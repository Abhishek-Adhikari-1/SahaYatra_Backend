import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Body, Controller, Post } from '@nestjs/common';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import type { CreateUserResponseDto } from './dto/create-user-response.dto.js';
import { UsersService } from './users.service.js';
import { UsersPolicy } from './policies/users.policy.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Can(UsersPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateUserDto,
  ): Promise<CreateUserResponseDto> {
    return this.usersService.create(actor, body);
  }
}
