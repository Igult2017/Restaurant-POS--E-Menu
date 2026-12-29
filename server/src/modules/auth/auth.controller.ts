import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { ConfigService } from '@nestjs/config';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { RegisterSchema, LoginSchema } from '../../common/validation/schemas';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { createHash } from 'crypto';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const CSRF_COOKIE_OPTIONS = {
  httpOnly: false, // Client needs to read this to send as X-CSRF-Token header
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function generateCsrfToken(): string {
  return createHash('sha256').update(Math.random().toString()).digest('hex');
}

@Controller('auth')
export class AuthController {
  constructor(
    private auth: AuthService,
    private config: ConfigService,
  ) {}

  @Public()
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) body: any,
    @Res() res: Response,
  ) {
    // Self-registration always defaults to CASHIER; role cannot be self-assigned
    const { access_token, user } = await this.auth.register(
      body.email,
      body.password,
      body.name,
      'CASHIER',
    );
    const csrfToken = generateCsrfToken();
    res.cookie('access_token', access_token, COOKIE_OPTIONS);
    res.cookie('csrf_token', csrfToken, CSRF_COOKIE_OPTIONS);
    return { user, csrf_token: csrfToken };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('admin/users')
  createAdminUser(
    @Body(new ZodValidationPipe(RegisterSchema)) body: any,
    @Res() res: Response,
  ) {
    return this.auth.register(
      body.email,
      body.password,
      body.name,
      body.role || 'CASHIER',
    ).then(({ access_token, user }) => {
      const csrfToken = generateCsrfToken();
      res.cookie('access_token', access_token, COOKIE_OPTIONS);
      res.cookie('csrf_token', csrfToken, CSRF_COOKIE_OPTIONS);
      return { user, csrf_token: csrfToken };
    });
  }

  @Public()
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) body: any,
    @Res() res: Response,
  ) {
    const { access_token, user } = await this.auth.login(body.email, body.password);
    const csrfToken = generateCsrfToken();
    res.cookie('access_token', access_token, COOKIE_OPTIONS);
    res.cookie('csrf_token', csrfToken, CSRF_COOKIE_OPTIONS);
    return { user, csrf_token: csrfToken };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Request() req: any) {
    return req.user;
  }

  @Post('logout')
  logout(@Res() res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('csrf_token');
    return { ok: true };
  }
}

