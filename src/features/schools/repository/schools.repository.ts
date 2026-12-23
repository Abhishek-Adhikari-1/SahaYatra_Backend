import { duplicate } from '../../../core/infrastructure/mongo/queries.js';
import type { UpdateSchoolDto } from '../dto/update-school.dto.js';
import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import {
  mongo,
  type ClientSession,
  type Connection,
  type Model,
} from 'mongoose';
import type { CreateSchoolDto } from '../dto/create-school.dto.js';
import { SCHOOL_MODEL, type School } from '../entities/schools.entity.js';

@Injectable()
export class SchoolsRepository {
  constructor(
    @InjectModel(SCHOOL_MODEL) private readonly schools: Model<School>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async nameInUse(name: string): Promise<boolean> {
    return (await this.schools.exists({ name })) !== null;
  }

  transaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
    return this.connection.transaction(work);
  }

  async create(
    { location, ...fields }: Omit<CreateSchoolDto, 'admin'>,
    session: ClientSession,
  ): Promise<School | null> {
    const school = new this.schools({
      ...fields,
      location: {
        type: 'Point',
        coordinates: [location.lng, location.lat],
      },
    });

    try {
      return await school.save({ session });
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000) {
        const keys: unknown = error.keyPattern;
        if (keys && typeof keys === 'object' && 'name' in keys) return null;
      }

      throw error;
    }
  }

  findById(id: string) {
    return this.schools.findById(id).lean().exec();
  }
  update(id: string, { location, ...fields }: UpdateSchoolDto) {
    const changes = {
      ...fields,
      ...(location && {
        location: { type: 'Point', coordinates: [location.lng, location.lat] },
      }),
    };
    return this.schools
      .findByIdAndUpdate(
        id,
        { $set: changes },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec()
      .catch(duplicate('A school with this name already exists'));
  }
}
