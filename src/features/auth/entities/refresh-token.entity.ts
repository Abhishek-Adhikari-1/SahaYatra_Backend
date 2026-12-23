import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import {
  SCHOOL_USER_ROLES,
  type SchoolUserRole,
} from '../../users/user-roles.js';
import { PLATFORM_ADMIN_ROLE } from '../auth.constants.js';

@Schema({ collection: 'refresh_tokens', timestamps: true, versionKey: false })
export class RefreshToken {
  declare createdAt: Date;
  declare updatedAt: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  userId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    required(this: RefreshToken) {
      return this.role !== PLATFORM_ADMIN_ROLE;
    },
  })
  schoolId?: Types.ObjectId;

  @Prop({
    type: String,
    enum: [...SCHOOL_USER_ROLES, PLATFORM_ADMIN_ROLE],
    required: true,
  })
  role: SchoolUserRole | typeof PLATFORM_ADMIN_ROLE;

  @Prop({ type: String, required: true, index: true })
  familyId: string;

  @Prop({ type: Number, default: 0 })
  sessionVersion?: number;

  @Prop({ type: String, required: true, unique: true, select: false })
  tokenHash: string;

  @Prop({ type: Date, required: true, expires: 0 })
  expiresAt: Date;

  @Prop({ type: Date, default: null })
  usedAt: Date | null;

  @Prop({ type: Date, default: null })
  revokedAt: Date | null;
}

export type NewRefreshToken = Omit<
  RefreshToken,
  'createdAt' | 'updatedAt' | 'usedAt' | 'revokedAt'
>;
export const REFRESH_TOKEN_MODEL = RefreshToken.name;
export const refreshTokenSchema = SchemaFactory.createForClass(RefreshToken);
