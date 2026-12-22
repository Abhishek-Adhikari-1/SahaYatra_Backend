import { IsMongoId } from 'class-validator';
export class DeviceIdDto {
  @IsMongoId() id: string;
}
