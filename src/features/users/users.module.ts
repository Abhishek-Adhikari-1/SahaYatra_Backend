import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller.js';
import {
  USER_ID_COUNTER_MODEL,
  USER_MODEL,
  userIdCounterSchema,
  userMongoSchema,
} from './entity/users.mongo-schema.js';
import { UsersRepository } from './entity/users.repository.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: USER_MODEL, schema: userMongoSchema },
      { name: USER_ID_COUNTER_MODEL, schema: userIdCounterSchema },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersRepository, UsersService],
})
export class UsersModule {}
