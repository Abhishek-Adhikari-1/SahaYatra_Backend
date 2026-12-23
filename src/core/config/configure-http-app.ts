import type { INestApplication } from '@nestjs/common';
import { StrictValidationPipe } from '../validation/strict-validation.pipe.js';
import { ConfigService } from '@nestjs/config';
import type { AppEnv } from './env.schema.js';
import { API_PREFIX } from './http.constants.js';
import { TransformInterceptor } from '../interceptors/transform.interceptor.js';

export function configureHttpApp(app: INestApplication): void {
  const config = app.get<ConfigService<AppEnv, true>>(ConfigService);
  const origins = config.get('CORS_ORIGINS', { infer: true });

  app.setGlobalPrefix(API_PREFIX);
  app.enableCsrfProtection({ trustedOrigins: origins });
  app.useGlobalPipes(
    new StrictValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor()); // transforms all responses to have a consistent shape after the controller handles them

  if (origins.length > 0) {
    app.enableCors({ origin: origins, credentials: true });
  }
}
