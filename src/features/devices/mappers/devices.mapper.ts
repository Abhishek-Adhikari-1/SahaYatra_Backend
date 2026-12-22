import type { SchoolActor } from '../../../core/authorization/permissions.js';
import { recordMetadata } from '../../../core/infrastructure/mongo/queries.js';
import type { DeviceResponseDto } from '../dto/device-response.dto.js';
import type { Device } from '../entities/devices.entity.js';
import type { Bus } from '../../buses/entities/buses.entity.js';
import { deviceFields } from '../policies/devices.policy.js';
import { ONLINE_WINDOW_MS } from '../devices.constants.js';

export function toDeviceResponseDto(
  actor: SchoolActor,
  device: Device,
  bus?: Bus,
): DeviceResponseDto {
  const { imei, model, protocol, lastSeenAt, simNumber } = device;
  return {
    ...recordMetadata(device),
    imei,
    model,
    protocol,
    ...deviceFields.readable(actor, null, { simNumber }),
    lastSeenAt: lastSeenAt?.toISOString() ?? null,
    online:
      lastSeenAt !== null &&
      Date.now() - lastSeenAt.getTime() < ONLINE_WINDOW_MS,
    bus: bus
      ? { id: bus._id.toHexString(), plateNumber: bus.plateNumber }
      : null,
  };
}
