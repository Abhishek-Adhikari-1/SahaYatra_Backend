import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import { BUS_STATUSES, type BusStatus } from '../buses.constants.js';

@Schema({ collection: 'buses', timestamps: true, versionKey: false })
export class Bus {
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
  @Prop({ type: String, required: true }) plateNumber: string;
  @Prop({ type: Number, required: true, min: 1, max: 100 }) capacity: number;
  @Prop({ type: String, enum: BUS_STATUSES, required: true, default: 'active' })
  status: BusStatus;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Device', default: null })
  deviceId: Types.ObjectId | null;

  @Prop({ type: Number, default: 0 })
  linkVersion: number;
}
export const BUS_MODEL = Bus.name;
export const busSchema = SchemaFactory.createForClass(Bus);
busSchema.index(
  { deviceId: 1 },
  {
    unique: true,
    partialFilterExpression: { deviceId: { $type: 'objectId' } },
  },
);
busSchema.index({ schoolId: 1, plateNumber: 1 }, { unique: true });
