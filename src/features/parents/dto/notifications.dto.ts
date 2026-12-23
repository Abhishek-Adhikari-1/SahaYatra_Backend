import { IsBoolean } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import { TransformBoolean } from '../../../core/validation/fields.js';

export class NotificationsDto {
  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  started?: boolean;
  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  approaching?: boolean;
  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  arrived?: boolean;
  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  boarded?: boolean;
}
