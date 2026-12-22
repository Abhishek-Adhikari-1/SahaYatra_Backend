import { IsIn } from 'class-validator';
import { ListDto, OptionalField } from '../../../core/dto/list.dto.js';
import { BUS_STATUSES, type BusStatus } from '../buses.constants.js';
export class ListBusesDto extends ListDto {
  @OptionalField()
  @IsIn(BUS_STATUSES)
  status?: BusStatus;
}
