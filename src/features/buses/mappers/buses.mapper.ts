import type { Device } from '../../devices/entities/devices.entity.js';
import { recordMetadata } from '../../../core/infrastructure/mongo/queries.js';
import type { BusResponseDto } from '../dto/bus-response.dto.js';
import type { Bus } from '../entities/buses.entity.js';

export function toBusResponseDto(bus: Bus, device?: Device): BusResponseDto {
  const { plateNumber, capacity, status } = bus;
  return {
    ...recordMetadata(bus),
    plateNumber,
    capacity,
    status,
    device: device ? { id: device._id.toHexString(), imei: device.imei } : null,
  };
}
