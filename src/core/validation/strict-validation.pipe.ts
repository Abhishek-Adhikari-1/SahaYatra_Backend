import { BadRequestException, ValidationPipe } from '@nestjs/common';

export class StrictValidationPipe extends ValidationPipe {
  protected override stripProtoKeys(value: unknown): void {
    super.stripProtoKeys(value);

    const pending = [value];
    while (pending.length) {
      const item = pending.pop();
      if (!item || typeof item !== 'object') continue;
      for (const [key, child] of Object.entries(item)) {
        if (Object.hasOwn(Object.prototype, key)) {
          throw new BadRequestException([`property ${key} should not exist`]);
        }
        if (child && typeof child === 'object') pending.push(child);
      }
    }
  }
}
