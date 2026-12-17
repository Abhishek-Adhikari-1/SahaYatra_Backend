import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersRepository } from './repository/users.repository.js';
import { UsersController } from './users.controller.js';
import { USER_MODEL, userSchema } from './entities/users.entity.js';
import { UsersService } from './users.service.js';
import { UsersPolicy } from './policies/users.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: USER_MODEL,
        schema: userSchema,
        waitForModelInit: true,
      },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersPolicy, UsersRepository, UsersService],
  exports: [UsersService, MongooseModule],
})
export class UsersModule {}
