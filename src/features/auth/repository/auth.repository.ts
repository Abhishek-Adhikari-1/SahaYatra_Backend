import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Model, Types } from 'mongoose';
import {
  PLATFORM_ADMIN_MODEL,
  type PlatformAdmin,
} from '../../platform_admins/entities/platform_admin.entity.js';
import { USER_MODEL, type User } from '../../users/entities/users.entity.js';
import { PLATFORM_ADMIN_ROLE } from '../auth.constants.js';

export type LoginAccount =
  | { kind: 'school'; record: User }
  | { kind: 'platform'; record: PlatformAdmin };

type AccountIdentity = {
  userId: string | Types.ObjectId;
  role: User['role'] | typeof PLATFORM_ADMIN_ROLE;
  schoolId?: string | Types.ObjectId;
};

@Injectable()
export class AuthRepository {
  constructor(
    @InjectModel(USER_MODEL) private readonly users: Model<User>,
    @InjectModel(PLATFORM_ADMIN_MODEL)
    private readonly admins: Model<PlatformAdmin>,
  ) {}

  async findByEmail(email: string): Promise<LoginAccount | null> {
    const [user, admin] = await Promise.all([
      this.users.findOne({ email }).select('+passwordHash').lean().exec(),
      this.admins
        .findOne({ email, disabled: { $ne: true } })
        .select('+passwordHash')
        .lean()
        .exec(),
    ]);

    if (user) return { kind: 'school', record: user };

    return admin ? { kind: 'platform', record: admin } : null;
  }

  async findByIdentity(
    { userId, schoolId, role }: AccountIdentity,
    session?: ClientSession,
  ): Promise<LoginAccount | null> {
    if (role === PLATFORM_ADMIN_ROLE) {
      const admin = await this.admins
        .findOne({ _id: userId, disabled: { $ne: true } })
        .session(session ?? null)
        .lean()
        .exec();
      return admin ? { kind: 'platform', record: admin } : null;
    }

    if (!schoolId) return null;
    const user = await this.users
      .findOne({ _id: userId, schoolId })
      .session(session ?? null)
      .lean()
      .exec();
    return user ? { kind: 'school', record: user } : null;
  }

  async changePassword(
    id: string,
    schoolId: string,
    currentHash: string,
    passwordHash: string,
  ) {
    const result = await this.users.updateOne(
      {
        _id: id,
        schoolId,
        passwordHash: currentHash,
        status: { $ne: 'inactive' },
      },
      { $set: { passwordHash }, $inc: { sessionVersion: 1 } },
    );
    return result.modifiedCount === 1;
  }
}
