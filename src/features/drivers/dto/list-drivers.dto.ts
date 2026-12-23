import { IsIn } from 'class-validator';
import { ListDto, OptionalField } from '../../../core/dto/list.dto.js';
import { DRIVER_STATUSES, type DriverStatus } from '../drivers.constants.js';

export class ListDriversDto extends ListDto {
  @OptionalField()
  @IsIn(DRIVER_STATUSES)
  status?: DriverStatus;
}
