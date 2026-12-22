import { IsMongoId } from 'class-validator';
export class BusIdDto {
  @IsMongoId() id: string;
}
