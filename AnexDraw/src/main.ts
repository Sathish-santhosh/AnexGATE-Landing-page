import 'dotenv/config';
import path from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import { AppModule } from './app.module.js';
import { datasheetsRouter } from './routes/datasheets.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(compression());
  app.use(cookieParser());
  app.use(express.urlencoded({ extended: false, limit: '16mb' }));
  app.use(express.json({ limit: '16mb' }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('AnexDRAW API')
    .setDescription('AnexDRAW - Fast, standalone NestJS + TypeScript diagramming backend')
    .setVersion('1.0.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  app.use('/datasheets', datasheetsRouter());

  const webappDir = process.env.WEBAPP_DIR || path.resolve(process.cwd(), 'webapp');
  app.use(
    express.static(webappDir, {
      index: 'index.html',
      maxAge: '1d',
      etag: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.manifest')) {
          res.setHeader('Content-Type', 'text/cache-manifest');
        } else if (filePath.endsWith('.mjs')) {
          res.setHeader('Content-Type', 'text/javascript');
        } else if (filePath.endsWith('index.html') || filePath.endsWith('.js') || filePath.endsWith('.css') || filePath.endsWith('.anexdraw')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  const port = Number(process.env.PORT) || 4000;
  await app.listen(port);
  console.log(`AnexDRAW server listening on http://localhost:${port}`);
  console.log(`Swagger UI available at http://localhost:${port}/docs`);
}

bootstrap();
