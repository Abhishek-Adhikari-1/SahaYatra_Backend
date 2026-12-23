import { IsInt, Max, Min, ValidateIf } from 'class-validator';
import {
  CodePointLength,
  TransformInteger,
  TransformString,
} from '../validation/fields.js';

export const OptionalField = () =>
  ValidateIf((_, value: unknown) => value !== undefined);

export class ListDto {
  @TransformInteger()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  page = 1;

  @TransformInteger()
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
