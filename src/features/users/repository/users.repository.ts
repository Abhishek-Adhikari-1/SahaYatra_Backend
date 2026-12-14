import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import {
  mongo,
  Types,
  type ClientSession,
  type Connection,
  type Model,
} from 'mongoose';
import { SCHOOL_COLLECTION } from '../../schools/schools.constants.js';
import {
  USER_MODEL,
  type NewUser,
  type User,
} from '../entities/users.entity.js';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectModel(USER_MODEL) private readonly users: Model<User>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async findSchoolId(schoolId: string): Promise<Types.ObjectId | null> {
    const school = await this.connection
      .getClient()
      .db(this.connection.name)
      .collection(SCHOOL_COLLECTION)
      .findOne(
        { _id: new Types.ObjectId(schoolId) },
        { projection: { _id: 1 } },
      );

    return school?._id ?? null;
  }

  async emailInUse(email: string, session?: ClientSession): Promise<boolean> {
    const user = await this.users.exists({ email }).session(session ?? null);

    if (user) return true;

    const account = await this.connection
      .getClient()
      .db(this.connection.name)
      .collection('platform_admins')
      .findOne({ email }, { projection: { _id: 1 }, session });

    return account !== null;
  }

  async create(input: NewUser, session?: ClientSession): Promise<User | null> {
    try {
      return await new this.users(input).save({ session });
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000) {
        const keys: unknown = error.keyPattern;

        if (keys && typeof keys === 'object' && 'email' in keys) return null;
      }

      throw error;
    }
  }
}
