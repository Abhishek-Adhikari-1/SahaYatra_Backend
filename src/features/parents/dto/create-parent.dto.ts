import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsObject, ValidateNested } from 'class-validator';
import { OptionalField } from '../../../core/dto/list.dto.js';
import {
  NameField,
  PhoneField,
  TransformBoolean,
} from '../../../core/validation/fields.js';
import {
  LANGUAGES,
  PARENT_RELATIONS,
  type Language,
  type ParentRelation,
} from '../parents.constants.js';
import { NotificationsDto } from './notifications.dto.js';

export class CreateParentDto {
  @NameField(80) name: string;
  @PhoneField() phone: string;
  @OptionalField() @IsIn(PARENT_RELATIONS) relation?: ParentRelation;
  @OptionalField() @IsIn(LANGUAGES) language?: Language;
  @OptionalField()
  @TransformBoolean()
  @IsBoolean()
  appAccess?: boolean;
  @OptionalField()
  @IsObject()
  @ValidateNested()
  @Type(() => NotificationsDto)
  notifications?: NotificationsDto;
}
