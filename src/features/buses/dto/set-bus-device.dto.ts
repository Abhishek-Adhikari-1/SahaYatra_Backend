import { IsBoolean, IsMongoId, ValidateIf } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  TransformBoolean,
  TransformNull,
} from '../../../core/validation/fields.js';

export class SetBusDeviceDto {
  @TransformNull()
  @ValidateIf((_, value: unknown) => value !== null)
  @IsMongoId()
  deviceId: string | null;

  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  confirm?: boolean;
}
