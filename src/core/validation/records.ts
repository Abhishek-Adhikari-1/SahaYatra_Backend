import { BadRequestException, NotFoundException } from '@nestjs/common';
export function requirePatch(patch: object) {
  if (!Object.values(patch).some((value) => value !== undefined))
    throw new BadRequestException('Provide at least one field to update');
}

export function requireRecord<T>(record: T | null, name: string): T {
  if (!record) throw new NotFoundException(name + ' not found');
  return record;
}
