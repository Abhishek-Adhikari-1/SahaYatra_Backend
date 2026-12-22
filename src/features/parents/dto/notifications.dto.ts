import { IsBoolean } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';

export class NotificationsDto {
  @OptionalField() @IsBoolean() started?: boolean;
  @OptionalField() @IsBoolean() approaching?: boolean;
  @OptionalField() @IsBoolean() arrived?: boolean;
  @OptionalField() @IsBoolean() boarded?: boolean;
}
