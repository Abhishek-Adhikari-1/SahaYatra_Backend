import {
  PARENT_MODEL,
  parentSchema,
} from '../parents/entities/parents.entity.js';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentsController } from './students.controller.js';
import { STUDENT_MODEL, studentSchema } from './entities/students.entity.js';
import { StudentsRepository } from './repository/students.repository.js';
import { StudentsService } from './students.service.js';
import { StudentsPolicy } from './policies/students.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PARENT_MODEL, schema: parentSchema, waitForModelInit: true },
      { name: STUDENT_MODEL, schema: studentSchema, waitForModelInit: true },
    ]),
  ],
  controllers: [StudentsController],
  providers: [StudentsPolicy, StudentsRepository, StudentsService],
})
export class StudentsModule {}
