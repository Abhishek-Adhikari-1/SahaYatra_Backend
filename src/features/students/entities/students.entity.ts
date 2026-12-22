import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { SCHOOL_MODEL } from '../../schools/entities/schools.entity.js';
import { STUDENT_STATUSES, type StudentStatus } from '../students.constants.js';

@Schema({ collection: 'students', timestamps: true, versionKey: false })
export class Student {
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
  @Prop({ type: String, required: true }) class: string;
  @Prop({ type: String, default: null }) section: string | null;
  @Prop({ type: String, default: null }) rollNumber: string | null;
  @Prop({
    type: String,
    enum: STUDENT_STATUSES,
    required: true,
    default: 'active',
  })
  status: StudentStatus;
  @Prop({
    type: [MongooseSchema.Types.ObjectId],
    ref: 'Parent',
    required: true,
  })
  parentIds: Types.ObjectId[];
}
export const STUDENT_MODEL = Student.name;
export const studentSchema = SchemaFactory.createForClass(Student);
studentSchema.index({ schoolId: 1, parentIds: 1 });
