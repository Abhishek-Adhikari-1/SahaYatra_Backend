import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import {
  PARENT_RELATIONS,
  LANGUAGES,
  type ParentRelation,
  type Language,
} from '../parents.constants.js';

@Schema({ _id: false })
class Notifications {
  @Prop({ type: Boolean, default: true }) started: boolean;
  @Prop({ type: Boolean, default: true }) approaching: boolean;
  @Prop({ type: Boolean, default: true }) arrived: boolean;
  @Prop({ type: Boolean, default: true }) boarded: boolean;
}

@Schema({ collection: 'parents', timestamps: true, versionKey: false })
export class Parent {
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
  @Prop({ type: String, required: true, unique: true }) phone: string;
  @Prop({
    type: String,
    enum: PARENT_RELATIONS,
    required: true,
    default: 'guardian',
  })
  relation: ParentRelation;
  @Prop({ type: String, enum: LANGUAGES, required: true, default: 'ne' })
  language: Language;
  @Prop({ type: Boolean, required: true, default: true }) appAccess: boolean;
  @Prop({
    type: SchemaFactory.createForClass(Notifications),
    default: () => ({}),
  })
  notifications: Notifications;
  @Prop({ type: Number, default: 0 }) linkVersion: number;
}
export const PARENT_MODEL = Parent.name;
export const parentSchema = SchemaFactory.createForClass(Parent);
