import { BUS_MODEL, type Bus } from '../../buses/entities/buses.entity.js';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  contains,
  duplicate,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import type { CreateDeviceDto } from '../dto/create-device.dto.js';
import type { UpdateDeviceDto } from '../dto/update-device.dto.js';
import type { ListDevicesDto } from '../dto/list-devices.dto.js';
import { DEVICE_MODEL, type Device } from '../entities/devices.entity.js';

@Injectable()
export class DevicesRepository {
  constructor(
    @InjectModel(BUS_MODEL) private readonly buses: Model<Bus>,
    @InjectModel(DEVICE_MODEL) private readonly devices: Model<Device>,
  ) {}

  async list(schoolId: string, query: ListDevicesDto) {
    const { q, linked } = query;
    const ids =
      linked === undefined
        ? []
        : await this.buses.distinct('deviceId', {
            schoolId,
            deviceId: { $ne: null },
          });
    return paginate(
      this.devices,
      {
        schoolId,
        ...(q && { imei: contains(q) }),
        ...(linked !== undefined && {
          _id: linked === 'true' ? { $in: ids } : { $nin: ids },
        }),
      },
      query,
    );
  }

  findById(schoolId: string, id: string) {
    return this.devices.findOne({ schoolId, _id: id }).exec();
  }

  create(schoolId: string, body: CreateDeviceDto) {
    return new this.devices(body)
      .set({ schoolId })
      .save()
      .catch(duplicate('IMEI already in use'));
  }

  update(schoolId: string, id: string, body: UpdateDeviceDto) {
    return this.devices
      .findOneAndUpdate(
        { schoolId, _id: id },
        { $set: body },
        { returnDocument: 'after', runValidators: true },
      )
      .exec()
      .catch(duplicate('IMEI already in use'));
  }

  remove(schoolId: string, id: string) {
    return this.devices.db.transaction(async (session) => {
      const device = await this.devices.findOneAndDelete(
        { schoolId, _id: id },
        { session },
      );
      if (device)
        await this.buses.updateOne(
          { schoolId, deviceId: id },
          { $set: { deviceId: null } },
          { session },
        );
      return device;
    });
  }
  busesFor(schoolId: string, devices: Device[]) {
    return this.buses
      .find({ schoolId, deviceId: { $in: devices.map((d) => d._id) } })
      .exec();
  }
}
