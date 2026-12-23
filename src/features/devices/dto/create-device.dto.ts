import { IsIn, Matches, ValidateIf } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  CodePointLength,
  PhoneField,
  TransformNull,
  TransformString,
} from '../../../core/validation/fields.js';
import { DEVICE_PROTOCOLS, type DeviceProtocol } from '../devices.constants.js';

export class CreateDeviceDto {
  @TransformString((value) => value.trim())
  @Matches(/^\d{15}$/)
  imei: string;

  @TransformString((value) => value.trim())
  @CodePointLength(1, 60)
  model: string;

  @OptionalField()
  @IsIn(DEVICE_PROTOCOLS)
  protocol?: DeviceProtocol;

  @TransformNull()
  @ValidateIf((_, value: unknown) => value != null)
  @PhoneField()
  simNumber?: string | null;
}
