import type { Device } from './entities/devices.entity.js';
import { Injectable } from '@nestjs/common';
import { requirePatch, requireRecord } from '../../core/validation/records.js';
import type { CreateDeviceDto } from './dto/create-device.dto.js';
import type { UpdateDeviceDto } from './dto/update-device.dto.js';
import type { ListDevicesDto } from './dto/list-devices.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { DeviceResponseDto } from './dto/device-response.dto.js';
import { toDeviceResponseDto } from './mappers/devices.mapper.js';
import { DevicesRepository } from './repository/devices.repository.js';

@Injectable()
export class DevicesService {
  constructor(private readonly devices: DevicesRepository) {}

  async list(
    actor: SchoolActor,
    query: ListDevicesDto,
  ): Promise<PageDto<DeviceResponseDto>> {
    const page = await this.devices.list(actor.schoolId, query);
    return { ...page, items: await this.withBuses(actor, page.items) };
  }

  async findOne(actor: SchoolActor, id: string): Promise<DeviceResponseDto> {
    const device = requireRecord(
      await this.devices.findById(actor.schoolId, id),
      'Device',
    );
    return (await this.withBuses(actor, [device]))[0];
  }

  async create(
    actor: SchoolActor,
    body: CreateDeviceDto,
  ): Promise<DeviceResponseDto> {
    return toDeviceResponseDto(
      actor,
      await this.devices.create(actor.schoolId, body),
    );
  }

  async update(
    actor: SchoolActor,
    id: string,
    body: UpdateDeviceDto,
  ): Promise<DeviceResponseDto> {
    requirePatch(body);
    const device = requireRecord(
      await this.devices.update(actor.schoolId, id, body),
      'Device',
    );
    return (await this.withBuses(actor, [device]))[0];
  }

  async remove(actor: SchoolActor, id: string): Promise<void> {
    requireRecord(await this.devices.remove(actor.schoolId, id), 'Device');
  }
  private async withBuses(actor: SchoolActor, devices: Device[]) {
    const buses = await this.devices.busesFor(actor.schoolId, devices);
    const byDevice = new Map(
      buses.map((bus) => [bus.deviceId?.toHexString(), bus]),
    );
    return devices.map((device) =>
      toDeviceResponseDto(
        actor,
        device,
        byDevice.get(device._id.toHexString()),
      ),
    );
  }
}
