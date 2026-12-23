import { randomInt } from 'node:crypto';
import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { hash } from 'argon2';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import { requireRecord, requirePatch } from '../../core/validation/records.js';
import { CODE_ATTEMPTS } from './drivers.constants.js';
import type { Driver } from './entities/drivers.entity.js';
import type { CreateDriverDto } from './dto/create-driver.dto.js';
import type { UpdateDriverDto } from './dto/update-driver.dto.js';
import type { ListDriversDto } from './dto/list-drivers.dto.js';
import { DriversRepository } from './repository/drivers.repository.js';
import { toDriverResponseDto } from './mappers/drivers.mapper.js';

function digits(length: number) {
  return String(randomInt(10 ** length)).padStart(length, '0');
}

@Injectable()
export class DriversService {
  constructor(private readonly drivers: DriversRepository) {}

  async list(actor: SchoolActor, query: ListDriversDto) {
    const page = await this.drivers.list(actor.schoolId, query);
    return { ...page, items: await this.withBuses(actor, page.items) };
  }

  async findOne(actor: SchoolActor, id: string) {
    const driver = requireRecord(
      await this.drivers.findById(actor.schoolId, id),
      'Driver',
    );
    return (await this.withBuses(actor, [driver]))[0];
  }

  async create(actor: SchoolActor, body: CreateDriverDto) {
    const pin = digits(6);
    const pinHash = await hash(pin);
    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
      const driver = await this.drivers.create(
        actor.schoolId,
        body,
        'D' + digits(5),
        pinHash,
      );
      if (driver)
        return { driver: (await this.withBuses(actor, [driver]))[0], pin };
    }
    throw new ServiceUnavailableException('Could not allocate a driver code');
  }

  async update(actor: SchoolActor, id: string, body: UpdateDriverDto) {
    requirePatch(body);
    const driver = requireRecord(
      await this.drivers.update(actor.schoolId, id, body),
      'Driver',
    );
    return (await this.withBuses(actor, [driver]))[0];
  }

  async resetPin(actor: SchoolActor, id: string) {
    const pin = digits(6);
    const result = await this.drivers.setPin(
      actor.schoolId,
      id,
      await hash(pin),
    );
    if (!result.matchedCount) throw new NotFoundException('Driver not found');
    return { pin };
  }

  async remove(actor: SchoolActor, id: string) {
    requireRecord(await this.drivers.remove(actor.schoolId, id), 'Driver');
  }

  private async withBuses(actor: SchoolActor, drivers: Driver[]) {
    const buses = await this.drivers.busesFor(actor.schoolId, drivers);
    const byId = new Map(buses.map((bus) => [bus._id.toHexString(), bus]));
    return drivers.map((driver) =>
      toDriverResponseDto(
        driver,
        driver.defaultBusId
          ? byId.get(driver.defaultBusId.toHexString())
          : undefined,
      ),
    );
  }
}
