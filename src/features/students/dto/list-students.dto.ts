import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsMongoId,
} from 'class-validator';
import { ListDto, OptionalField } from '../../../core/dto/list.dto.js';
import {
  CodePointLength,
  TransformString,
} from '../../../core/validation/fields.js';
import { STUDENT_STATUSES, type StudentStatus } from '../students.constants.js';
export class ListStudentsDto extends ListDto {
  @OptionalField()
  @TransformString((value) => value.trim())
  @CodePointLength(1, 20)
  class?: string;
  @OptionalField()
  @TransformString((value) => value.trim())
  @CodePointLength(1, 10)
  section?: string;
  @OptionalField()
  @IsIn(STUDENT_STATUSES)
  status?: StudentStatus;
  @OptionalField()
  @IsMongoId()
  parentId?: string;
  @OptionalField()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.split(',').map((id) => id.trim()) : value,
  )
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsMongoId({ each: true })
  ids?: string[];
}
