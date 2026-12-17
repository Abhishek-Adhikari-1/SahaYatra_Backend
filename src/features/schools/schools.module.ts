import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module.js';
import { SCHOOL_MODEL, schoolSchema } from './entities/schools.entity.js';
import { SchoolsRepository } from './repository/schools.repository.js';
import { SchoolsController } from './schools.controller.js';
import { SchoolsService } from './schools.service.js';
import { SchoolsPolicy } from './policies/schools.policy.js';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      {
        name: SCHOOL_MODEL,
        schema: schoolSchema,
        waitForModelInit: true,
      },
    ]),
  ],
  controllers: [SchoolsController],
  providers: [SchoolsPolicy, SchoolsRepository, SchoolsService],
})
export class SchoolsModule {}
