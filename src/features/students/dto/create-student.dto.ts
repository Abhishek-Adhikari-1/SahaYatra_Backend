import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsMongoId,
  ValidateIf,
} from 'class-validator';
import {
  CodePointLength,
  NameField,
  TransformNull,
  TransformString,
} from '../../../core/validation/fields.js';
import { OptionalField } from '../../../core/dto/list.dto.js';
import { STUDENT_STATUSES, type StudentStatus } from '../students.constants.js';

export class CreateStudentDto {
  @NameField(80) name: string;

  @TransformString((value) => value.trim())
  @CodePointLength(1, 20)
  class: string;

  @TransformNull()
  @ValidateIf((_, value: unknown) => value != null)
  @TransformString((value) => value.trim())
  @CodePointLength(1, 10)
  section?: string | null;

  @TransformNull()
  @ValidateIf((_, value: unknown) => value != null)
  @TransformString((value) => value.trim())
  @CodePointLength(1, 20)
  rollNumber?: string | null;

  @OptionalField()
  @IsIn(STUDENT_STATUSES)
  status?: StudentStatus;

  @Transform(({ value }: { value: unknown }) =>
    Array.isArray(value)
      ? value.map((id: unknown) =>
          typeof id === 'string' ? id.toLowerCase() : id,
        )
      : value,
  )
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @ArrayUnique()
  @IsMongoId({ each: true })
  parentIds: string[];
}
