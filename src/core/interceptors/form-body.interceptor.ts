import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';

function parseBoolean(fields: Record<string, unknown>, key: string) {
  if (fields[key] === 'true') fields[key] = true;
  if (fields[key] === 'false') fields[key] = false;
}

// URL-encoded forms carry strings. Keep IDs, phone numbers and credentials intact.
@Injectable()
export class FormBodyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context
      .switchToHttp()
      .getRequest<
        Request<Record<string, string>, unknown, Record<string, unknown>>
      >();
    const body = request.body;
    if (!body || !request.is('application/x-www-form-urlencoded'))
      return next.handle();

    if (typeof body.capacity === 'string' && /^\d+$/.test(body.capacity))
      body.capacity = Number(body.capacity);
    parseBoolean(body, 'confirm');
    parseBoolean(body, 'appAccess');
    const toggles = body.notifications;
    if (toggles && typeof toggles === 'object' && !Array.isArray(toggles)) {
      for (const field of ['started', 'approaching', 'arrived', 'boarded'])
        parseBoolean(toggles as Record<string, unknown>, field);
    }
    for (const field of ['deviceId', 'section', 'rollNumber', 'simNumber']) {
      if (body[field] === 'null') body[field] = null;
    }
    return next.handle();
  }
}
