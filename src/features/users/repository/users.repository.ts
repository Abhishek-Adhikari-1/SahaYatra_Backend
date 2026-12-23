import {
  contains,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import type { ListUsersDto } from '../dto/list-users.dto.js';
import { SCHOOL_MEMBER_ROLES, type UserStatus } from '../user-roles.js';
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
import type { UpdateUserDto } from '../dto/update-user.dto.js';
import {
  USER_MODEL,
  type NewUser,
  type User,
} from '../entities/users.entity.js';

function handleDuplicateEmail(error: unknown): 'email-in-use' {
  if (error instanceof mongo.MongoServerError && error.code === 11000) {
    const keys: unknown = error.keyPattern;
    if (keys && typeof keys === 'object' && 'email' in keys)
      return 'email-in-use';
  }
  throw error;
}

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

  create(
    input: NewUser,
    session?: ClientSession,
  ): Promise<User | 'email-in-use'> {
    return new this.users(input).save({ session }).catch(handleDuplicateEmail);
  }

  findById(schoolId: string, id: string): Promise<User | null> {
    return this.users.findOne({ schoolId, _id: id }).lean().exec();
  }

  update(
    schoolId: string,
    id: string,
    expectedRole: User['role'],
    patch: UpdateUserDto,
  ): Promise<User | null | 'email-in-use'> {
    return this.users
      .findOneAndUpdate(
        { schoolId, _id: id, role: expectedRole },
        { $set: patch },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec()
      .catch(handleDuplicateEmail);
  }

  list(schoolId: string, query: ListUsersDto, canSearchContacts: boolean) {
    const { role, q } = query;
    const fields = canSearchContacts ? ['name', 'email', 'phone'] : ['name'];
    return paginate(
      this.users,
      {
        schoolId,
        ...(role && { role }),
        ...(q && { $or: fields.map((field) => ({ [field]: contains(q) })) }),
      },
      query,
    );
  }

  setStatus(schoolId: string, id: string, status: UserStatus) {
    return this.users
      .findOneAndUpdate(
        { schoolId, _id: id, role: { $in: SCHOOL_MEMBER_ROLES } },
        {
          $set: { status },
          ...(status === 'inactive' && { $inc: { sessionVersion: 1 } }),
        },
        { returnDocument: 'after', runValidators: true },
      )
      .lean()
      .exec();
  }

  remove(schoolId: string, id: string) {
    return this.users
      .findOneAndDelete({
        schoolId,
        _id: id,
        role: { $in: SCHOOL_MEMBER_ROLES },
      })
      .exec();
  }
}
