import type { DriverStatus } from '../drivers.constants.js';

export class DriverResponseDto {
  id: string;
  name: string;
  code: string;
  phone: string;
  licenceNumber: string;
  licenceExpiry: string;
  status: DriverStatus;
  defaultBus: { id: string; plateNumber: string } | null;
  createdAt: string;
  updatedAt: string;
}

export class PinResponseDto {
  pin: string;
}
export class DriverWithPinResponseDto extends PinResponseDto {
  driver: DriverResponseDto;
}
