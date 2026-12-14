import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Types } from 'mongoose';

@Schema({ collection: 'platform_admins', timestamps: true, versionKey: false })
export class PlatformAdmin {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
  })
  email: string;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;
}

export type PlatformAdminRecord = PlatformAdmin;
export const PLATFORM_ADMIN_MODEL = PlatformAdmin.name;
export const platformAdminSchema = SchemaFactory.createForClass(PlatformAdmin);
