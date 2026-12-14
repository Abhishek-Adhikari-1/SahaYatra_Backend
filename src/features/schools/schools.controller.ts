import { Body, Controller, Post } from '@nestjs/common';
import {
  createSchoolSchema,
  type CreateSchoolDto,
  type CreateSchoolResponseDto,
} from './dto/schools.schema.js';
import { SchoolsService } from './schools.service.js';

@Controller('platform/schools')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Post()
  create(
    @Body({ schema: createSchoolSchema }) body: CreateSchoolDto,
  ): Promise<CreateSchoolResponseDto> {
    return this.schoolsService.create(body);
  }
}
