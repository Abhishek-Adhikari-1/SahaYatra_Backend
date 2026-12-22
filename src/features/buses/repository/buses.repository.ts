import { Injectable } from '@nestjs/common';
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
  constructor(@InjectModel(BUS_MODEL) private readonly buses: Model<Bus>) {}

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
    return this.buses.findOneAndDelete({ schoolId, _id: id }).exec();
  }
}
