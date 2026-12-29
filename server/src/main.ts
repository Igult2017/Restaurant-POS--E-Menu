import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import * as express from 'express';
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
});

function validateEnv(config: ConfigService) {
  const nodeEnv = config.get<string>('NODE_ENV', 'development');
  const isProduction = nodeEnv === 'production';

  const jwtSecret = config.get<string>('jwt.secret');
  if (isProduction && (!jwtSecret || jwtSecret === 'change-me-in-production')) {
    throw new Error('JWT_SECRET must be set to a secure value in production');
  }

  const databaseUrl = config.get<string>('database.url');
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }

  const corsOrigin = config.get<string>('app.corsOrigin');
  if (isProduction && corsOrigin === '*') {
    throw new Error('CORS_ORIGIN cannot be * in production');
  }

  // SSRF URL allowlist validation
  const allowedPesapalUrls = ['https://cybqa.pesapal.com/pesapalv3', 'https://api.pesapal.com/pesapalv3'];
  const pesapalBaseUrl = config.get<string>('pesapal.baseUrl');
  if (pesapalBaseUrl && !allowedPesapalUrls.includes(pesapalBaseUrl)) {
    throw new Error(`PESAPAL_BASE_URL must be one of: ${allowedPesapalUrls.join(', ')}`);
  }

  const allowedWhatsappVersions = ['v18.0', 'v19.0', 'v20.0'];
  const whatsappApiVersion = config.get<string>('whatsapp.apiVersion');
  if (whatsappApiVersion && !allowedWhatsappVersions.includes(whatsappApiVersion)) {
    throw new Error(`WHATSAPP_API_VERSION must be one of: ${allowedWhatsappVersions.join(', ')}`);
  }

  // Warn about missing optional but important configs
  if (isProduction) {
    if (!config.get<string>('pesapal.consumerKey')) {
      logger.warn('PESAPAL_CONSUMER_KEY not set');
    }
    if (!config.get<string>('whatsapp.accessToken')) {
      logger.warn('WHATSAPP_ACCESS_TOKEN not set');
    }
  }
}

  // CSRF protection middleware - requires token on state-changing methods
  function csrfMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    const skipPaths = ['/api/payments/webhooks/pesapal/ipn', '/api/whatsapp/webhook'];

    if (safeMethods.includes(req.method) || skipPaths.includes(req.path)) {
      return next();
    }

    const token = req.headers['x-csrf-token'] as string;
    const cookieToken = req.cookies?.csrf_token;

    if (!token || !cookieToken || token !== cookieToken) {
      return res.status(403).json({ error: 'CSRF token validation failed' });
    }

    next();
  }

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    logger: false, // Use our pino logger instead
  });

  const configService = app.get(ConfigService);
  validateEnv(configService);

  const port = configService.get<number>('PORT', 3000);
  const apiPrefix = configService.get<string>('API_PREFIX', 'api');

  // Security headers via Helmet
  app.use(helmet());
  app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));

  // Body size limits to prevent DoS
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ limit: '100kb', extended: true }));

  // Global rate limiting (60 requests per minute per IP)
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many requests, please try again later' },
    }),
  );

  app.use(cookieParser());
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // CSRF protection (after cookieParser so we can read cookies)
  app.use(csrfMiddleware);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TimeoutInterceptor());

  app.enableCors({
    origin: configService.get<string>('CORS_ORIGIN', 'http://localhost:5173'),
    credentials: true,
  });

  app.useWebSocketAdapter(new IoAdapter(app));

  const config = new DocumentBuilder()
    .setTitle('Dala POS API')
    .setDescription('Restaurant Management POS System API')
    .setVersion('1.0')
    .addTag('auth', 'Authentication')
    .addTag('menu', 'Menu Management')
    .addTag('orders', 'Orders')
    .addTag('payments', 'Payments')
    .addTag('reservations', 'Reservations')
    .addTag('kds', 'Kitchen Display System')
    .addTag('whatsapp', 'WhatsApp CRM')
    .addTag('analytics', 'Analytics & Reports')
    .addTag('inventory', 'Inventory Management')
    .addTag('offers', 'Offers & Promos')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port, '0.0.0.0');
  logger.info(`Server running on port ${port}`);
}

bootstrap();
