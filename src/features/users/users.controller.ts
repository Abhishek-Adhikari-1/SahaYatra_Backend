import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import { ListUsersDto } from './dto/list-users.dto.js';
import { UpdateUserStatusDto } from './dto/update-user-status.dto.js';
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

  @Get()
  @Can(UsersPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListUsersDto,
  ): Promise<PageDto<UserProfileResponseDto>> {
    return this.usersService.list(actor, query);
  }

  @Patch(':id/status')
  @Can(UsersPolicy, 'manage')
  setStatus(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: UserIdDto,
    @Body() { status }: UpdateUserStatusDto,
  ): Promise<UserProfileResponseDto> {
    return this.usersService.setStatus(actor, id, status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(UsersPolicy, 'manage')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: UserIdDto,
  ): Promise<void> {
    return this.usersService.remove(actor, id);
  }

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
