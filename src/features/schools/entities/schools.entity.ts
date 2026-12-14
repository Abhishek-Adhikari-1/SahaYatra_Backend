import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import {
  DEFAULT_SCHOOL_GEOFENCE_RADIUS_M,
  DEFAULT_SCHOOL_PLAN,
  SCHOOL_PLANS,
  SCHOOL_COLLECTION,
  SCHOOL_TIMEZONE,
  type SchoolPlan,
} from '../schools.constants.js';

@Schema({ _id: false })
class SchoolLocation {
  @Prop({ type: String, enum: ['Point'], required: true })
  type: 'Point';

  @Prop({ type: [Number], required: true })
  coordinates: [lng: number, lat: number];
}

@Schema({ collection: SCHOOL_COLLECTION, timestamps: true, versionKey: false })
export class School {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;

  @Prop({ type: String, trim: true, required: true, unique: true })
  name: string;

  @Prop({ type: String, default: '' })
  address: string;

  @Prop({ type: String, default: null })
  phone: string | null;

  @Prop({
    type: String,
    enum: [SCHOOL_TIMEZONE],
    default: SCHOOL_TIMEZONE,
    required: true,
  })
  timezone: typeof SCHOOL_TIMEZONE;

  @Prop({ type: SchemaFactory.createForClass(SchoolLocation), required: true })
  location: SchoolLocation;

  @Prop({ type: Number, default: DEFAULT_SCHOOL_GEOFENCE_RADIUS_M })
  geofenceRadiusM: number;

  @Prop({
    type: String,
    enum: SCHOOL_PLANS,
    default: DEFAULT_SCHOOL_PLAN,
    required: true,
  })
  plan: SchoolPlan;
}

export const SCHOOL_MODEL = School.name;
export const schoolSchema = SchemaFactory.createForClass(School);
