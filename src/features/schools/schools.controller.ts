import { Can } from '@nestjs/authorization';
import { Body, Controller, Post } from '@nestjs/common';
import { CreateSchoolDto } from './dto/create-school.dto.js';
import type { CreateSchoolResponseDto } from './dto/create-school-response.dto.js';
import { SchoolsService } from './schools.service.js';
import { SchoolsPolicy } from './policies/schools.policy.js';

@Controller('platform/schools')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Post()
  @Can(SchoolsPolicy, 'create')
  create(@Body() body: CreateSchoolDto): Promise<CreateSchoolResponseDto> {
    return this.schoolsService.create(body);
  }
}
