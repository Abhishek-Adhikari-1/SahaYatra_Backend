import { IsMongoId } from 'class-validator';
export class ParentIdDto {
  @IsMongoId() id: string;
}
