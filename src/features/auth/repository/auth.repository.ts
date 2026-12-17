import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Model } from 'mongoose';
import {
  PLATFORM_ADMIN_MODEL,
  type PlatformAdmin,
} from '../../platform_admins/entities/platform_admin.entity.js';
import { USER_MODEL, type User } from '../../users/entities/users.entity.js';
import type { RefreshToken } from '../entities/refresh-token.entity.js';
import { PLATFORM_ADMIN_ROLE } from '../auth.constants.js';

export type LoginAccount =
  | { kind: 'school'; record: User }
  | { kind: 'platform'; record: PlatformAdmin };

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

  async findForRefresh(
    {
      userId,
      schoolId,
      role,
    }: Pick<RefreshToken, 'userId' | 'schoolId' | 'role'>,
    session: ClientSession,
  ): Promise<LoginAccount | null> {
    if (role === PLATFORM_ADMIN_ROLE) {
      const admin = await this.admins
        .findOne({ _id: userId, disabled: { $ne: true } })
        .session(session)
        .lean()
        .exec();
      return admin ? { kind: 'platform', record: admin } : null;
    }

    if (!schoolId) return null;
    const user = await this.users
      .findOne({ _id: userId, schoolId })
      .session(session)
      .lean()
      .exec();
    return user ? { kind: 'school', record: user } : null;
  }
}
