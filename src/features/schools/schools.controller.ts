import { Can } from '@nestjs/authorization';
import { CurrentUser } from '@nestjs/authentication';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { SchoolResponseDto } from './dto/school-response.dto.js';
import { UpdateSchoolDto } from './dto/update-school.dto.js';
import { Body, Controller, Post, Get, Patch } from '@nestjs/common';
import { CreateSchoolDto } from './dto/create-school.dto.js';
import type { CreateSchoolResponseDto } from './dto/create-school-response.dto.js';
import { SchoolsService } from './schools.service.js';
import { SchoolsPolicy } from './policies/schools.policy.js';

@Controller()
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Get('schools/me')
  @Can(SchoolsPolicy, 'read')
  me(@CurrentUser() actor: SchoolActor): Promise<SchoolResponseDto> {
    return this.schoolsService.findOne(actor.schoolId);
  }

  @Patch('schools/me')
  @Can(SchoolsPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Body() body: UpdateSchoolDto,
  ): Promise<SchoolResponseDto> {
    return this.schoolsService.update(actor.schoolId, body);
  }

  @Post('platform/schools')
  @Can(SchoolsPolicy, 'create')
  create(@Body() body: CreateSchoolDto): Promise<CreateSchoolResponseDto> {
    return this.schoolsService.create(body);
  }
}
