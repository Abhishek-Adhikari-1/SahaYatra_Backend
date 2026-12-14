import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureHttpApp } from './core/config/configure-http-app.js';
import type { AppEnv } from './core/config/env.schema.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<AppEnv, true>>(ConfigService);

  configureHttpApp(app);
  app.enableShutdownHooks();

  await app.listen(config.get('API_PORT', { infer: true }), '0.0.0.0');
}
await bootstrap();
