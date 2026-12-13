import {
  StandardSchemaValidationPipe,
  type INestApplication,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppEnv } from './env.schema.js';

export function configureHttpApp(app: INestApplication): void {
  const config = app.get<ConfigService<AppEnv, true>>(ConfigService);
  const origins = config.get('CORS_ORIGINS', { infer: true });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  if (origins.length > 0) {
    app.enableCors({ origin: origins });
  }
}
