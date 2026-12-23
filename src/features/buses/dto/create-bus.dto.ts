import { IsIn, IsInt, Max, Min } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  CodePointLength,
  TransformInteger,
  TransformString,
} from '../../../core/validation/fields.js';
import { BUS_STATUSES, type BusStatus } from '../buses.constants.js';
export class CreateBusDto {
  @TransformString((value) => value.trim().replace(/\s+/g, ' ').toUpperCase())
  @CodePointLength(2, 20)
  plateNumber: string;

  @TransformInteger()
  @IsInt()
  @Min(1)
  @Max(100)
  capacity: number;

  @OptionalField()
  @IsIn(BUS_STATUSES)
  status?: BusStatus;
}
