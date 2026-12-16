import { IsNumber, Max, Min } from 'class-validator';
import { TransformString } from '../../../core/validation/fields.js';

function decimal(value: string) {
  const text = value.trim();
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : value;
}

export class SchoolLocationDto {
  @TransformString(decimal)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @TransformString(decimal)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng: number;
}
