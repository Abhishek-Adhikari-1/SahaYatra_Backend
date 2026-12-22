import {
  STUDENT_MODEL,
  studentSchema,
} from '../students/entities/students.entity.js';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ParentsController } from './parents.controller.js';
import { PARENT_MODEL, parentSchema } from './entities/parents.entity.js';
import { ParentsRepository } from './repository/parents.repository.js';
import { ParentsService } from './parents.service.js';
import { ParentsPolicy } from './policies/parents.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: STUDENT_MODEL, schema: studentSchema, waitForModelInit: true },
      { name: PARENT_MODEL, schema: parentSchema, waitForModelInit: true },
    ]),
  ],
  controllers: [ParentsController],
  providers: [ParentsPolicy, ParentsRepository, ParentsService],
})
export class ParentsModule {}
