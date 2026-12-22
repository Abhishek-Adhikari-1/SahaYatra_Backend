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
import { StudentsPolicy } from './policies/students.policy.js';
import { StudentIdDto } from './dto/student-id.dto.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { ListStudentsDto } from './dto/list-students.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { StudentResponseDto } from './dto/student-response.dto.js';
import { StudentsService } from './students.service.js';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @Can(StudentsPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListStudentsDto,
  ): Promise<PageDto<StudentResponseDto>> {
    return this.studentsService.list(actor, query);
  }

  @Get('classes')
  @Can(StudentsPolicy, 'read')
  classes(@CurrentUser() actor: SchoolActor): Promise<{ items: string[] }> {
    return this.studentsService.classes(actor);
  }

  @Get(':id')
  @Can(StudentsPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: StudentIdDto,
  ): Promise<StudentResponseDto> {
    return this.studentsService.findOne(actor, id);
  }

  @Post()
  @Can(StudentsPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateStudentDto,
  ): Promise<StudentResponseDto> {
    return this.studentsService.create(actor, body);
  }

  @Patch(':id')
  @Can(StudentsPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: StudentIdDto,
    @Body() body: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    return this.studentsService.update(actor, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(StudentsPolicy, 'delete')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: StudentIdDto,
  ): Promise<void> {
    return this.studentsService.remove(actor, id);
  }
}
