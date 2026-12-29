import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

const COMPLEX_PASSWORD = 'TestPass123!';

const createMockQB = vi.hoisted(() => {
  const obj: any = {};
  const chain = vi.fn().mockReturnValue(obj);
  obj.select = chain;
  obj.from = chain;
  obj.where = chain;
  obj.orderBy = chain;
  obj.offset = chain;
  obj.for = chain;
  obj.insert = chain;
  obj.update = chain;
  obj.delete = chain;
  obj.values = chain;
  obj.set = chain;
  obj.limit = vi.fn();
  obj.returning = vi.fn();
  return obj;
});

vi.mock('../../db', () => ({
  db: {
    select: vi.fn().mockReturnValue(createMockQB),
    insert: vi.fn().mockReturnValue(createMockQB),
    update: vi.fn().mockReturnValue(createMockQB),
    delete: vi.fn().mockReturnValue(createMockQB),
    transaction: vi.fn(async (fn: any) => fn(createMockQB)),
  },
}));
vi.mock('drizzle-orm', () => ({
  eq: vi.fn(), and: vi.fn(), gte: vi.fn(), lt: vi.fn(), lte: vi.fn(),
  gt: vi.fn(), or: vi.fn(), sql: vi.fn(), desc: vi.fn(), asc: vi.fn(),
  count: vi.fn(), sum: vi.fn(), avg: vi.fn(),
}));
vi.mock('bcryptjs', () => ({
  hash: vi.fn(), compare: vi.fn(),
}));

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;

  beforeEach(() => {
    vi.clearAllMocks();
    jwtService = { sign: vi.fn().mockReturnValue('fake-token') } as any;
    vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
    vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
    authService = new AuthService(jwtService);
  });

  describe('register', () => {
    it('should create a user and return a token', async () => {
      createMockQB.limit.mockResolvedValue([]);
      createMockQB.returning.mockResolvedValue([{
        id: 'user-1', email: 'test@example.com', name: 'Test User', role: 'CASHIER',
        failed_login_attempts: 0, locked_until: null,
      }]);

      const result = await authService.register('test@example.com', COMPLEX_PASSWORD, 'Test User', 'CASHIER');

      expect(bcrypt.hash).toHaveBeenCalledWith(COMPLEX_PASSWORD, 12);
      expect(result.access_token).toBe('fake-token');
      expect(result.user.email).toBe('test@example.com');
    });

    it('should reject weak password', async () => {
      await expect(authService.register('test@example.com', 'weak', 'Test User', 'CASHIER'))
        .rejects.toThrow('Password must be at least 8 characters');
    });

    it('should throw if email already exists', async () => {
      createMockQB.limit.mockResolvedValue([{ id: 'existing' }]);

      await expect(authService.register('test@example.com', COMPLEX_PASSWORD, 'Test User', 'CASHIER'))
        .rejects.toThrow('Email already registered');
    });
  });

  describe('login', () => {
    it('should validate credentials and return a token', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com', name: 'Test User', role: 'CASHIER', is_active: true, password_hash: 'hashed-password', failed_login_attempts: 0, locked_until: null };
      createMockQB.limit.mockResolvedValue([mockUser]);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const result = await authService.login('test@example.com', COMPLEX_PASSWORD);

      expect(bcrypt.compare).toHaveBeenCalledWith(COMPLEX_PASSWORD, 'hashed-password');
      expect(result.access_token).toBe('fake-token');
    });

    it('should throw for inactive user', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com', is_active: false, password_hash: 'hashed-password', failed_login_attempts: 0, locked_until: null };
      createMockQB.limit.mockResolvedValue([mockUser]);

      const result = await authService.login('test@example.com', COMPLEX_PASSWORD).catch(e => e);
      expect(result).toBeInstanceOf(UnauthorizedException);
    });

    it('should throw for wrong password', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com', is_active: true, password_hash: 'hashed-password', failed_login_attempts: 0, locked_until: null };
      createMockQB.limit.mockResolvedValue([mockUser]);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(authService.login('test@example.com', 'wrong-password'))
        .rejects.toThrow('Invalid credentials');
    });

    it('should lock account after 5 failed attempts', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com', is_active: true, password_hash: 'hashed-password', failed_login_attempts: 4, locked_until: null };
      createMockQB.limit.mockResolvedValue([mockUser]);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(authService.login('test@example.com', 'wrong-password'))
        .rejects.toThrow('Invalid credentials');

      expect(createMockQB.set).toHaveBeenCalled();
    });

    it('should throw for locked account', async () => {
      const lockedUntil = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      const mockUser = { id: 'user-1', email: 'test@example.com', is_active: true, password_hash: 'hashed-password', failed_login_attempts: 5, locked_until: lockedUntil };
      createMockQB.limit.mockResolvedValue([mockUser]);

      await expect(authService.login('test@example.com', COMPLEX_PASSWORD))
        .rejects.toThrow('locked');
    });
  });
});
