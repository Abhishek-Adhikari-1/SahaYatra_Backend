import { IsMongoId } from 'class-validator';
export class StudentIdDto {
  @IsMongoId() id: string;
}
