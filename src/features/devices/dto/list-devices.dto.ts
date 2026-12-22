import { IsIn } from 'class-validator';
import { ListDto, OptionalField } from '../../../core/dto/list.dto.js';
export class ListDevicesDto extends ListDto {
  @OptionalField()
  @IsIn(['true', 'false'])
  linked?: 'true' | 'false';
}
