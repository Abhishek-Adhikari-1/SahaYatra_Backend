import { Type } from 'class-transformer';
import {
  Equals,
  IsIn,
  IsObject,
  IsString,
  Matches,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  CodePointLength,
  NameField,
  TransformString,
} from '../../../core/validation/fields.js';
import { SchoolUserCredentialsDto } from '../../users/dto/school-user-credentials.dto.js';
import {
  DEFAULT_SCHOOL_PLAN,
  SCHOOL_PLANS,
  SCHOOL_TIMEZONE,
  type SchoolPlan,
} from '../schools.constants.js';
import { SchoolLocationDto } from './school-location.dto.js';

export class CreateSchoolDto {
  @NameField(120)
  name: string;

  @TransformString((value) => value.trim())
  @IsString()
  @CodePointLength(0, 300)
  address = '';

  @ValidateIf((_, value: unknown) => value !== undefined)
  @TransformString((value) => value.trim())
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'Use E.164 phone format, e.g. +9779812345678',
  })
  phone?: string;

  @Equals(SCHOOL_TIMEZONE)
  timezone: typeof SCHOOL_TIMEZONE = SCHOOL_TIMEZONE;

  @IsObject()
  @ValidateNested()
  @Type(() => SchoolLocationDto)
  location: SchoolLocationDto;

  @IsIn(SCHOOL_PLANS)
  plan: SchoolPlan = DEFAULT_SCHOOL_PLAN;

  @IsObject()
  @ValidateNested()
  @Type(() => SchoolUserCredentialsDto)
  admin: SchoolUserCredentialsDto;
}
