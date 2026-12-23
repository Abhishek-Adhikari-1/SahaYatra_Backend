import { IsMongoId, ValidateIf } from 'class-validator';
import { TransformNull } from '../../../core/validation/fields.js';

export class SetDriverBusDto {
  @TransformNull()
  @ValidateIf((_, value: unknown) => value !== null)
  @IsMongoId()
  defaultBusId: string | null;
}
