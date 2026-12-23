import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import { BUS_MODEL } from '../../buses/entities/buses.entity.js';
import { DRIVER_STATUSES, type DriverStatus } from '../drivers.constants.js';

@Schema({ collection: 'drivers', timestamps: true, versionKey: false })
export class Driver {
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
  @Prop({ type: String, required: true }) name: string;
  @Prop({ type: String, required: true }) phone: string;
  @Prop({ type: String, required: true, immutable: true, unique: true })
  code: string;
  @Prop({ type: String, required: true, select: false }) pinHash: string;
  @Prop({ type: String, required: true }) licenceNumber: string;
  @Prop({ type: String, required: true }) licenceExpiry: string;
  @Prop({
    type: String,
    enum: DRIVER_STATUSES,
    required: true,
    default: 'active',
  })
  status: DriverStatus;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: BUS_MODEL, default: null })
  defaultBusId: Types.ObjectId | null;
}
export const DRIVER_MODEL = Driver.name;
export const driverSchema = SchemaFactory.createForClass(Driver);
driverSchema.index({ schoolId: 1, defaultBusId: 1 });
