import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import {
  SCHOOL_USER_ROLES,
  type SchoolUserRole,
  USER_STATUSES,
  type UserStatus,
} from '../user-roles.js';

@Schema({ collection: 'users', timestamps: true, id: false, versionKey: false })
export class User {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: SCHOOL_MODEL,
    required: true,
    index: true,
    immutable: true,
  })
  schoolId: Types.ObjectId;

  @Prop({ type: String, trim: true, required: true })
  name: string;

  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    required: true,
  })
  email: string;

  @Prop({ type: String, trim: true })
  phone?: string;

  @Prop({ type: String, enum: SCHOOL_USER_ROLES, required: true })
  role: SchoolUserRole;

  @Prop({
    type: String,
    enum: USER_STATUSES,
    default: 'active',
    required: true,
  })
  status: UserStatus;

  @Prop({ type: Number, default: 0 })
  sessionVersion: number;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;
}

export type NewUser = Omit<
  User,
  '_id' | 'createdAt' | 'updatedAt' | 'status' | 'sessionVersion'
>;

export const USER_MODEL = User.name;
export const userSchema = SchemaFactory.createForClass(User);
