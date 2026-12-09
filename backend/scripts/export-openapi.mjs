import 'reflect-metadata';
import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '../dist/app.module.js';

// Preview mode scans the real controllers without starting the server or opening a database.
const app = await NestFactory.create(AppModule, { preview: true, logger: false, abortOnError: false });
try {
  const config = new DocumentBuilder()
    .setTitle('Grafic API')
    .setVersion('1.0.0')
    .setOpenAPIVersion('3.1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'opaque' })
    .build();
  const document = SwaggerModule.createDocument(app, config);
  await writeFile(new URL('../dist/openapi.json', import.meta.url), JSON.stringify(document, null, 2) + '\n');
} finally {
  await app.close();
}
