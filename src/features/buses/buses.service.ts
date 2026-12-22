import type { Bus } from './entities/buses.entity.js';
import type { SetBusDeviceDto } from './dto/set-bus-device.dto.js';
import { Injectable } from '@nestjs/common';
import { requirePatch, requireRecord } from '../../core/validation/records.js';
import type { CreateBusDto } from './dto/create-bus.dto.js';
import type { UpdateBusDto } from './dto/update-bus.dto.js';
import type { ListBusesDto } from './dto/list-buses.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { BusResponseDto } from './dto/bus-response.dto.js';
import { toBusResponseDto } from './mappers/buses.mapper.js';
import { BusesRepository } from './repository/buses.repository.js';

@Injectable()
export class BusesService {
  constructor(private readonly buses: BusesRepository) {}

  async list(
    actor: SchoolActor,
    query: ListBusesDto,
  ): Promise<PageDto<BusResponseDto>> {
    const page = await this.buses.list(actor.schoolId, query);
    return { ...page, items: await this.withDevices(actor, page.items) };
  }

  async findOne(actor: SchoolActor, id: string): Promise<BusResponseDto> {
    const bus = requireRecord(
      await this.buses.findById(actor.schoolId, id),
      'Bus',
    );
    return (await this.withDevices(actor, [bus]))[0];
  }

  async create(
    actor: SchoolActor,
    body: CreateBusDto,
  ): Promise<BusResponseDto> {
    return toBusResponseDto(await this.buses.create(actor.schoolId, body));
  }

  async update(
    actor: SchoolActor,
    id: string,
    body: UpdateBusDto,
  ): Promise<BusResponseDto> {
    requirePatch(body);
    const bus = requireRecord(
      await this.buses.update(actor.schoolId, id, body),
      'Bus',
    );
    return (await this.withDevices(actor, [bus]))[0];
  }

  async remove(actor: SchoolActor, id: string): Promise<void> {
    requireRecord(await this.buses.remove(actor.schoolId, id), 'Bus');
  }
  async setDevice(
    actor: SchoolActor,
    id: string,
    body: SetBusDeviceDto,
  ): Promise<BusResponseDto> {
    const bus = requireRecord(
      await this.buses.setDevice(actor.schoolId, id, body),
      'Bus',
    );
    return (await this.withDevices(actor, [bus]))[0];
  }
  private async withDevices(actor: SchoolActor, buses: Bus[]) {
    const devices = await this.buses.devicesFor(actor.schoolId, buses);
    const byId = new Map(
      devices.map((device) => [device._id.toHexString(), device]),
    );
    return buses.map((bus) =>
      toBusResponseDto(
        bus,
        bus.deviceId ? byId.get(bus.deviceId.toHexString()) : undefined,
      ),
    );
  }
}
