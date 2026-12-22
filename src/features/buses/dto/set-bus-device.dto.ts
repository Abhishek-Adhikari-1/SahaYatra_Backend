import { IsBoolean, IsMongoId, ValidateIf } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
export class SetBusDeviceDto {
  @ValidateIf((_, value: unknown) => value !== null)
  @IsMongoId()
  deviceId: string | null;

  @OptionalField()
  @IsBoolean()
  confirm?: boolean;
}
