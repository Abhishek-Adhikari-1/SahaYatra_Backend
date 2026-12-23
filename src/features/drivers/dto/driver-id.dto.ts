import { IsMongoId } from 'class-validator';
export class DriverIdDto {
  @IsMongoId() id: string;
}
