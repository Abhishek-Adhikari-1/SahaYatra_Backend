import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { mongo, type ClientSession, type Model } from 'mongoose';
import {
  contains,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import { BUS_MODEL, type Bus } from '../../buses/entities/buses.entity.js';
import { DRIVER_MODEL, type Driver } from '../entities/drivers.entity.js';
import type { CreateDriverDto } from '../dto/create-driver.dto.js';
import type { UpdateDriverDto } from '../dto/update-driver.dto.js';
import type { ListDriversDto } from '../dto/list-drivers.dto.js';

@Injectable()
export class DriversRepository {
  constructor(
    @InjectModel(DRIVER_MODEL) private readonly drivers: Model<Driver>,
    @InjectModel(BUS_MODEL) private readonly buses: Model<Bus>,
  ) {}

  list(schoolId: string, query: ListDriversDto) {
    const { status, q } = query;
    return paginate(
      this.drivers,
      {
        schoolId,
        ...(status && { status }),
        ...(q && {
          $or: [
            { name: contains(q) },
            { code: contains(q) },
            { phone: contains(q) },
          ],
        }),
      },
      query,
    );
  }

  findById(schoolId: string, id: string) {
    return this.drivers.findOne({ schoolId, _id: id }).exec();
  }

  busesFor(schoolId: string, drivers: Driver[]) {
    const ids = drivers.flatMap((driver) =>
      driver.defaultBusId ? [driver.defaultBusId] : [],
    );
    return this.buses
      .find({ schoolId, _id: { $in: ids } })
      .select('plateNumber')
      .exec();
  }

  async create(
    schoolId: string,
    body: CreateDriverDto,
    code: string,
    pinHash: string,
  ) {
    try {
      return await this.withBus(schoolId, body.defaultBusId, (session) =>
        new this.drivers(body)
          .set({ schoolId, code, pinHash })
          .save({ session }),
      );
    } catch (error) {
      if (
        error instanceof mongo.MongoServerError &&
        error.code === 11000 &&
        error.keyPattern?.code
      )
        return null;
      throw error;
    }
  }

  update(schoolId: string, id: string, patch: UpdateDriverDto) {
    return this.withBus(schoolId, patch.defaultBusId, (session) =>
      this.drivers
        .findOneAndUpdate(
          { schoolId, _id: id },
          { $set: patch },
          { session, returnDocument: 'after', runValidators: true },
        )
        .exec(),
    );
  }

  setPin(schoolId: string, id: string, pinHash: string) {
    return this.drivers
      .updateOne({ schoolId, _id: id }, { $set: { pinHash } })
      .exec();
  }

  remove(schoolId: string, id: string) {
    return this.drivers.findOneAndDelete({ schoolId, _id: id }).exec();
  }

  private withBus<T>(
    schoolId: string,
    busId: string | null | undefined,
    write: (session?: ClientSession) => Promise<T>,
  ) {
    if (!busId) return write();
    // Synchronize assignment with concurrent bus deletion.
    return this.drivers.db.transaction(async (session) => {
      const bus = await this.buses.updateOne(
        { schoolId, _id: busId },
        { $inc: { linkVersion: 1 } },
        { session, timestamps: false },
      );
      if (!bus.matchedCount) throw new NotFoundException('Bus not found');
      return write(session);
    });
  }
}
