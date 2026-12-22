import type { DeviceProtocol } from '../devices.constants.js';
export class DeviceResponseDto {
  id: string;
  imei: string;
  model: string;
  protocol: DeviceProtocol;
  simNumber?: string | null;
  bus: { id: string; plateNumber: string } | null;
  lastSeenAt: string | null;
  online: boolean;
  createdAt: string;
  updatedAt: string;
}
