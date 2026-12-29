import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { db } from '../../db';
import { users } from '../../db/schema/users';
import * as bcrypt from 'bcryptjs';
import { eq, and, gte } from 'drizzle-orm';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

const PASSWORD_COMPLEXITY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService) {}

  async register(email: string, password: string, name: string, role: string) {
    // Password complexity validation
    if (!PASSWORD_COMPLEXITY_REGEX.test(password)) {
      throw new ConflictException(
        'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
      );
    }

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      throw new ConflictException('Email already registered');
    }

    const password_hash = await bcrypt.hash(password, 12);
    const [user] = await db.insert(users).values({
      email,
      password_hash,
      name,
      role,
    }).returning();

    return this.signToken(user);
  }

  async login(email: string, password: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || !user.is_active) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      throw new ForbiddenException(
        `Account is locked until ${user.locked_until}. Please try again later.`,
      );
    }

    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      // Increment failed attempts
      const failedAttempts = (user.failed_login_attempts || 0) + 1;
      const updateData: any = { failed_login_attempts: failedAttempts };

      // Lock account if max attempts reached
      if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockoutUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
        updateData.locked_until = lockoutUntil;
      }

      await db.update(users).set(updateData).where(eq(users.id, user.id));

      // Log failed attempt (audit)
      console.error(`[AUTH] Failed login attempt for ${email} (attempt ${failedAttempts}/${MAX_FAILED_ATTEMPTS})`);

      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on successful login
    await db.update(users)
      .set({ failed_login_attempts: 0, locked_until: null })
      .where(eq(users.id, user.id));

    return this.signToken(user);
  }

  async validateUser(payload: JwtPayload) {
    const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
    if (!user || !user.is_active) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Check if account is locked
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      throw new ForbiddenException(
        `Account is locked until ${user.locked_until}. Please try again later.`,
      );
    }

    return { id: user.id, email: user.email, role: user.role, name: user.name };
  }

  private signToken(user: { id: string; email: string; role: string; name: string }) {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    const access_token = this.jwt.sign(payload);
    return { access_token, user: { id: user.id, email: user.email, role: user.role, name: user.name } };
  }
}
