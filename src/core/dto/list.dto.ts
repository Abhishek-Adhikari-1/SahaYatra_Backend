import { IsInt, Max, Min, ValidateIf } from 'class-validator';
import { CodePointLength, TransformString } from '../validation/fields.js';

export const OptionalField = () =>
  ValidateIf((_, value: unknown) => value !== undefined);

function decimal(value: string) {
  return /^\d+$/.test(value) ? Number(value) : value;
}

export class ListDto {
  @TransformString(decimal)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  page = 1;

  @TransformString(decimal)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 25;

  @OptionalField()
  @TransformString((value) => value.trim())
  @CodePointLength(1, 80)
  q?: string;
}

export type PageDto<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
