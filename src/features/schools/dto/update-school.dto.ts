import { PartialType, PickType } from '@nestjs/mapped-types';
import { IsInt, Min, Max } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  CodePointLength,
  TransformInteger,
  TransformString,
} from '../../../core/validation/fields.js';
import { CreateSchoolDto } from './create-school.dto.js';

export class UpdateSchoolDto extends PartialType(
  PickType(CreateSchoolDto, ['name', 'phone', 'location']),
  { skipNullProperties: false },
) {
  @OptionalField()
  @TransformString((value) => value.trim())
  @CodePointLength(0, 300)
  address?: string;

  @OptionalField()
  @TransformInteger()
  @IsInt()
  @Min(1)
  @Max(10000)
  geofenceRadiusM?: number;
}
