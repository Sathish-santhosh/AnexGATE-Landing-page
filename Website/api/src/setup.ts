import {
  StandardSchemaValidationPipe,
  type INestApplication,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { Env } from './config/env.js';

/** Everything main.ts sets up on the app, shared with the e2e tests. */
export function configureApp(app: NestExpressApplication): INestApplication {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const trustProxy = config.get('TRUST_PROXY', { infer: true });
  app.set(
    'trust proxy',
    /^\d+$/.test(trustProxy)
      ? Number(trustProxy)
      : trustProxy === 'true'
        ? true
        : trustProxy === 'false'
          ? false
          : trustProxy,
  );
  app.disable('x-powered-by');
  app.use(helmet());
  app.useBodyParser('json', { limit: '64kb' });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  const origins = config.get('CORS_ORIGINS', { infer: true });
  if (origins.length)
    app.enableCors({ origin: origins, methods: ['GET', 'POST'] });
  app.enableShutdownHooks();

  const swagger =
    config.get('SWAGGER', { infer: true }) ??
    config.get('NODE_ENV', { infer: true }) !== 'production';
  if (swagger) {
    const document = new DocumentBuilder()
      .setTitle('AnexGATE website API')
      .setDescription(
        'Captcha, contact, support, partner and download forms of anexgate.com.',
      )
      .setVersion('1.0')
      .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'admin')
      .build();
    SwaggerModule.setup('api/docs', app, () =>
      SwaggerModule.createDocument(app, document),
    );
  }
  return app;
}
