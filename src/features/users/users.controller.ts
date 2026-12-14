import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  createUserSchema,
  updateUserSchema,
  userParamsSchema,
} from './dto/users.schema.js';
import type { CreateUser, UpdateUser, UserParams } from './dto/users.schema.js';
import { UsersService } from './users.service.js';
import type { User } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(): User[] {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param({ schema: userParamsSchema }) params: UserParams): User {
    return this.usersService.findOne(params.id);
  }

  @Post()
  create(@Body({ schema: createUserSchema }) body: CreateUser): User {
    return this.usersService.create(body);
  }

  @Patch(':id')
  update(
    @Param({ schema: userParamsSchema }) params: UserParams,
    @Body({ schema: updateUserSchema }) body: UpdateUser,
  ): User {
    return this.usersService.update(params.id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param({ schema: userParamsSchema }) params: UserParams): void {
    this.usersService.remove(params.id);
  }
}
