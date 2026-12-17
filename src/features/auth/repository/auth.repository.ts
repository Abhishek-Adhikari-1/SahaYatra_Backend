import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  PLATFORM_ADMIN_MODEL,
  type PlatformAdmin,
} from '../../platform_admins/entities/platform_admin.entity.js';
import { USER_MODEL, type User } from '../../users/entities/users.entity.js';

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
}
