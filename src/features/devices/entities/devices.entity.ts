import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import { DEVICE_PROTOCOLS, type DeviceProtocol } from '../devices.constants.js';

@Schema({ collection: 'devices', timestamps: true, versionKey: false })
export class Device {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: SCHOOL_MODEL,
    required: true,
    immutable: true,
    index: true,
  })
  schoolId: Types.ObjectId;
  @Prop({ type: String, required: true, unique: true }) imei: string;
  @Prop({ type: String, required: true }) model: string;
  @Prop({
    type: String,
    enum: DEVICE_PROTOCOLS,
    required: true,
    default: 'gps-text',
  })
  protocol: DeviceProtocol;
  @Prop({ type: String, default: null }) simNumber: string | null;
  @Prop({ type: Date, default: null }) lastSeenAt: Date | null;
  @Prop({ type: Number, default: 0 }) linkVersion: number;
}
export const DEVICE_MODEL = Device.name;
export const deviceSchema = SchemaFactory.createForClass(Device);
