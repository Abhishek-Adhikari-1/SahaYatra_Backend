import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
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
  Query,
} from '@nestjs/common';
import { ParentsPolicy } from './policies/parents.policy.js';
import { ParentIdDto } from './dto/parent-id.dto.js';
import { CreateParentDto } from './dto/create-parent.dto.js';
import { UpdateParentDto } from './dto/update-parent.dto.js';
import { ListParentsDto } from './dto/list-parents.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { ParentResponseDto } from './dto/parent-response.dto.js';
import { ParentsService } from './parents.service.js';

@Controller('parents')
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Get()
  @Can(ParentsPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListParentsDto,
  ): Promise<PageDto<ParentResponseDto>> {
    return this.parentsService.list(actor, query);
  }

  @Get(':id')
  @Can(ParentsPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: ParentIdDto,
  ): Promise<ParentResponseDto> {
    return this.parentsService.findOne(actor, id);
  }

  @Post()
  @Can(ParentsPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateParentDto,
  ): Promise<ParentResponseDto> {
    return this.parentsService.create(actor, body);
  }

  @Patch(':id')
  @Can(ParentsPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: ParentIdDto,
    @Body() body: UpdateParentDto,
  ): Promise<ParentResponseDto> {
    return this.parentsService.update(actor, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(ParentsPolicy, 'delete')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: ParentIdDto,
  ): Promise<void> {
    return this.parentsService.remove(actor, id);
  }
}
