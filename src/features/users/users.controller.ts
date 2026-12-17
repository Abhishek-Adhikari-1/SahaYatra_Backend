import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import type { CreateUserResponseDto } from './dto/create-user-response.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserIdDto } from './dto/user-id.dto.js';
import type { UserProfileResponseDto } from './dto/user-profile-response.dto.js';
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

  @Get('me')
  @Can(UsersPolicy, 'read')
  me(@CurrentUser() actor: SchoolActor): Promise<UserProfileResponseDto> {
    return this.usersService.findOne(actor, actor.id);
  }

  @Get(':id')
  @Can(UsersPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: UserIdDto,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.findOne(actor, id);
  }

  @Patch('me')
  @Can(UsersPolicy, 'update')
  updateMe(
    @CurrentUser() actor: SchoolActor,
    @Body() body: UpdateUserDto,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.update(actor, actor.id, body);
  }

  @Patch(':id')
  @Can(UsersPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: UserIdDto,
    @Body() body: UpdateUserDto,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.update(actor, id, body);
  }
}
