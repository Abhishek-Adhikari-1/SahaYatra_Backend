import { Body, Controller, Post } from '@nestjs/common';
import {
  createUserSchema,
  type CreateUserDto,
  type CreateUserResponseDto,
} from './dto/users.schema.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(
    @Body({ schema: createUserSchema }) body: CreateUserDto,
  ): Promise<CreateUserResponseDto> {
    return this.usersService.create(body);
  }
}
