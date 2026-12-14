import { Injectable, type OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  USER_ID_COUNTER_MODEL,
  USER_MODEL,
  UserIdCounter,
  UserRecord,
} from './users.mongo-schema.js';
import { CreateUser, UpdateUser } from '../dto/users.schema.js';

@Injectable()
export class UsersRepository implements OnModuleInit {
  constructor(
    @InjectModel(USER_MODEL) private readonly users: Model<UserRecord>,
    @InjectModel(USER_ID_COUNTER_MODEL)
    private readonly counters: Model<UserIdCounter>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.users.init();
  }

  findAll(): Promise<UserRecord[]> {
    return this.users.find().sort({ id: 1 }).lean().exec();
  }

  findOne(id: number): Promise<UserRecord | null> {
    return this.users.findOne({ id }).lean().exec();
  }

  async create(input: CreateUser): Promise<UserRecord> {
    const counter = await this.counters
      .findOneAndUpdate(
        { _id: 'users' },
        { $inc: { value: 1 } },
        { upsert: true, returnDocument: 'after' },
      )
      .orFail()
      .lean()
      .exec();

    return this.users.create({ ...input, id: counter.value });
  }

  update(id: number, input: UpdateUser): Promise<UserRecord | null> {
    return this.users
      .findOneAndUpdate(
        { id },
        { $set: input },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.users.deleteOne({ id }).exec();
    return result.deletedCount > 0;
  }
}
