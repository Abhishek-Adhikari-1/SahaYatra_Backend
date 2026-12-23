import { PartialType } from '@nestjs/mapped-types';
import { IsDateString, IsIn, Matches } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  NameField,
  PhoneField,
  CodePointLength,
  TransformString,
} from '../../../core/validation/fields.js';
import { DRIVER_STATUSES, type DriverStatus } from '../drivers.constants.js';
import { SetDriverBusDto } from './set-driver-bus.dto.js';

export class CreateDriverDto extends PartialType(SetDriverBusDto) {
  @NameField(80) name: string;
  @PhoneField() phone: string;

  @TransformString((value) => value.trim())
  @CodePointLength(3, 30)
  licenceNumber: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  licenceExpiry: string;

  @OptionalField()
  @IsIn(DRIVER_STATUSES)
  status?: DriverStatus;
}
