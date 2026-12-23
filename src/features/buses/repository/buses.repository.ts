import {
  DEVICE_MODEL,
  type Device,
} from '../../devices/entities/devices.entity.js';
import {
  DRIVER_MODEL,
  type Driver,
} from '../../drivers/entities/drivers.entity.js';
import type { SetBusDeviceDto } from '../dto/set-bus-device.dto.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  contains,
  duplicate,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import type { CreateBusDto } from '../dto/create-bus.dto.js';
import type { UpdateBusDto } from '../dto/update-bus.dto.js';
import type { ListBusesDto } from '../dto/list-buses.dto.js';
import { BUS_MODEL, type Bus } from '../entities/buses.entity.js';

@Injectable()
export class BusesRepository {
  constructor(
    @InjectModel(DRIVER_MODEL) private readonly drivers: Model<Driver>,
    @InjectModel(DEVICE_MODEL) private readonly devices: Model<Device>,
    @InjectModel(BUS_MODEL) private readonly buses: Model<Bus>,
  ) {}

  list(schoolId: string, query: ListBusesDto) {
    const { q, status } = query;
    return paginate(
      this.buses,
      {
        schoolId,
        ...(q && { plateNumber: contains(q) }),
        ...(status && { status }),
      },
      query,
    );
  }

  findById(schoolId: string, id: string) {
    return this.buses.findOne({ schoolId, _id: id }).exec();
  }

  create(schoolId: string, body: CreateBusDto) {
    return new this.buses(body)
      .set({ schoolId })
      .save()
      .catch(duplicate('Plate number already in use'));
  }

  update(schoolId: string, id: string, body: UpdateBusDto) {
    return this.buses
      .findOneAndUpdate(
        { schoolId, _id: id },
        { $set: body },
        { returnDocument: 'after', runValidators: true },
      )
      .exec()
      .catch(duplicate('Plate number already in use'));
  }

  remove(schoolId: string, id: string) {
    return this.buses.db.transaction(async (session) => {
      const bus = await this.buses.findOneAndDelete(
        { schoolId, _id: id },
        { session },
      );
      if (bus)
        await this.drivers.updateMany(
          { schoolId, defaultBusId: id },
          { $set: { defaultBusId: null } },
          { session },
        );
      return bus;
    });
  }
  devicesFor(schoolId: string, buses: Bus[]) {
    const ids = buses.flatMap((bus) => (bus.deviceId ? [bus.deviceId] : []));
    return this.devices
      .find({ schoolId, _id: { $in: ids } })
      .select('imei')
      .exec();
  }

  setDevice(
    schoolId: string,
    id: string,
    { deviceId, confirm }: SetBusDeviceDto,
  ) {
    return this.buses.db
      .transaction(async (session) => {
        const bus = await this.buses
          .findOne({ schoolId, _id: id })
          .session(session);
        if (!bus) throw new NotFoundException('Bus not found');
        if (deviceId !== null) {
          // Write the device too so concurrent deletion cannot leave a dangling link.
          const lock = await this.devices.updateOne(
            { schoolId, _id: deviceId },
            { $inc: { linkVersion: 1 } },
            { session, timestamps: false },
          );
          if (!lock.matchedCount)
            throw new NotFoundException('Device not found');
          const other = await this.buses
            .findOne({ schoolId, deviceId, _id: { $ne: id } })
            .session(session);
          if (other && !confirm)
            throw new ConflictException({
              statusCode: 409,
              message: 'Device already assigned',
              busId: other._id.toHexString(),
              plateNumber: other.plateNumber,
            });
          if (other)
            await this.buses.updateOne(
              { schoolId, _id: other._id },
              { $set: { deviceId: null } },
              { session },
            );
        }
        return this.buses
          .findOneAndUpdate(
            { schoolId, _id: id },
            { $set: { deviceId } },
            { session, returnDocument: 'after' },
          )
          .exec();
      })
      .catch(duplicate('Device already assigned'));
  }
}
