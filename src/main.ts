import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from '@fastify/helmet';
import compress from '@fastify/compress';
import fastifyCookie from '@fastify/cookie';
import fastifyMultipart from '@fastify/multipart';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './_common/exceptions/http.exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: false,
      trustProxy: true,
      bodyLimit: 10 * 1024 * 1024, // 10MB payload limit
    }),
  );

  // Fastify native plugins
  await app.register(helmet as any, { contentSecurityPolicy: false });
  await app.register(compress as any, { encodings: ['gzip', 'deflate'] });
  await app.register(fastifyCookie as any);
  await app.register(fastifyMultipart as any, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB file limit
    },
  });

  app.setGlobalPrefix('api/v1');

  // Safe CORS with allowed list and regex support for *.store.com subdomains
  const allowedOriginsEnv = process.env.CORS_ORIGINS;
  const isProduction = process.env.NODE_ENV === 'production';

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      if (allowedOriginsEnv) {
        const allowedList = allowedOriginsEnv.split(',').map((o) => o.trim());
        if (allowedList.includes(origin)) return callback(null, true);
      }

      // Allow localhost in non-production
      if (!isProduction && /^https?:\/\/localhost(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }

      // Allow tenant subdomains if ROOT_DOMAIN configured
      const rootDomain = process.env.ROOT_DOMAIN;
      if (rootDomain) {
        const regex = new RegExp(`^https?:\\/\\/([a-z0-9-]+\\.)?${rootDomain.replace('.', '\\.')}(:\\d+)?$`);
        if (regex.test(origin)) return callback(null, true);
      }

      // If in dev and no specific rule matched, permit for local testing
      if (!isProduction) {
        return callback(null, true);
      }

      callback(new Error(`CORS origin not allowed: ${origin}`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger setup
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Multi-Tenant WaaS Platform API')
    .setDescription(
      'Schema-per-Tenant API for E-Commerce Stores, Artists/Quote Portals & Service Businesses',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addGlobalParameters({
      name: 'x-tenant-id',
      in: 'header',
      required: false,
      description: 'Tenant subdomain override (e.g. m-mobile, ressam-ali)',
      schema: { type: 'string', example: 'm-mobile' },
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  // Redirect root / to Swagger UI /docs
  const fastify = app.getHttpAdapter().getInstance();
  fastify.get('/', (_req: any, reply: any) => {
    reply.redirect('/docs');
  });

  const port = Number(process.env.PORT || 3000);
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection caught:', reason);
  });
  await app.listen(port, '0.0.0.0');
  logger.log(`Fastify Multi-Tenant Server running on http://localhost:${port}/api/v1`);
  logger.log(`Swagger Docs available at http://localhost:${port}/docs`);
}

void bootstrap();
