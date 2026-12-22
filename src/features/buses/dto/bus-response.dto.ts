import type { BusStatus } from '../buses.constants.js';
export class BusResponseDto {
  id: string;
  plateNumber: string;
  capacity: number;
  status: BusStatus;
  device: { id: string; imei: string } | null;
  createdAt: string;
  updatedAt: string;
}
