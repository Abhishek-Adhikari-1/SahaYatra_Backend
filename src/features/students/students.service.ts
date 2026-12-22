import type { Student } from './entities/students.entity.js';
import { Injectable } from '@nestjs/common';
import { requirePatch, requireRecord } from '../../core/validation/records.js';
import type { CreateStudentDto } from './dto/create-student.dto.js';
import type { UpdateStudentDto } from './dto/update-student.dto.js';
import type { ListStudentsDto } from './dto/list-students.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { StudentResponseDto } from './dto/student-response.dto.js';
import { toStudentResponseDto } from './mappers/students.mapper.js';
import { StudentsRepository } from './repository/students.repository.js';

@Injectable()
export class StudentsService {
  constructor(private readonly students: StudentsRepository) {}

  async list(
    actor: SchoolActor,
    query: ListStudentsDto,
  ): Promise<PageDto<StudentResponseDto>> {
    const page = await this.students.list(actor.schoolId, query);
    return { ...page, items: await this.withParents(actor, page.items) };
  }

  async findOne(actor: SchoolActor, id: string): Promise<StudentResponseDto> {
    const student = requireRecord(
      await this.students.findById(actor.schoolId, id),
      'Student',
    );
    return (await this.withParents(actor, [student]))[0];
  }

  async create(
    actor: SchoolActor,
    body: CreateStudentDto,
  ): Promise<StudentResponseDto> {
    const student = await this.students.create(actor.schoolId, body);
    return (await this.withParents(actor, [student]))[0];
  }

  async update(
    actor: SchoolActor,
    id: string,
    body: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    requirePatch(body);
    const student = requireRecord(
      await this.students.update(actor.schoolId, id, body),
      'Student',
    );
    return (await this.withParents(actor, [student]))[0];
  }

  async remove(actor: SchoolActor, id: string): Promise<void> {
    requireRecord(await this.students.remove(actor.schoolId, id), 'Student');
  }

  async classes(actor: SchoolActor): Promise<{ items: string[] }> {
    const classes = await this.students.classes(actor.schoolId);
    return {
      items: classes.sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true }),
      ),
    };
  }

  private async withParents(actor: SchoolActor, students: Student[]) {
    const parents = await this.students.parentsFor(actor.schoolId, students);
    const byId = new Map(
      parents.map((parent) => [parent._id.toHexString(), parent]),
    );
    return students.map((student) => toStudentResponseDto(student, byId));
  }
}
