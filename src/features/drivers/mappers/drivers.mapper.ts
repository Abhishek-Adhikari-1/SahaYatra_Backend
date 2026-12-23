import { recordMetadata } from '../../../core/infrastructure/mongo/queries.js';
import type { Driver } from '../entities/drivers.entity.js';
import type { Bus } from '../../buses/entities/buses.entity.js';
import type { DriverResponseDto } from '../dto/driver-response.dto.js';

export function toDriverResponseDto(
  driver: Driver,
  bus?: Bus,
): DriverResponseDto {
  const { name, phone, code, licenceNumber, licenceExpiry, status } = driver;
  return {
    ...recordMetadata(driver),
    name,
    phone,
    code,
    licenceNumber,
    licenceExpiry,
    status,
    defaultBus: bus
      ? { id: bus._id.toHexString(), plateNumber: bus.plateNumber }
      : null,
  };
}
