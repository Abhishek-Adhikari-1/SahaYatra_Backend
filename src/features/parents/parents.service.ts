import type { Parent } from './entities/parents.entity.js';
import { Injectable } from '@nestjs/common';
import { requirePatch, requireRecord } from '../../core/validation/records.js';
import type { CreateParentDto } from './dto/create-parent.dto.js';
import type { UpdateParentDto } from './dto/update-parent.dto.js';
import type { ListParentsDto } from './dto/list-parents.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { ParentResponseDto } from './dto/parent-response.dto.js';
import { toParentResponseDto } from './mappers/parents.mapper.js';
import { ParentsRepository } from './repository/parents.repository.js';

@Injectable()
export class ParentsService {
  constructor(private readonly parents: ParentsRepository) {}

  async list(
    actor: SchoolActor,
    query: ListParentsDto,
  ): Promise<PageDto<ParentResponseDto>> {
    const page = await this.parents.list(actor.schoolId, query);
    return { ...page, items: await this.withChildren(actor, page.items) };
  }

  async findOne(actor: SchoolActor, id: string): Promise<ParentResponseDto> {
    const parent = requireRecord(
      await this.parents.findById(actor.schoolId, id),
      'Parent',
    );
    return (await this.withChildren(actor, [parent]))[0];
  }

  async create(
    actor: SchoolActor,
    body: CreateParentDto,
  ): Promise<ParentResponseDto> {
    return toParentResponseDto(await this.parents.create(actor.schoolId, body));
  }

  async update(
    actor: SchoolActor,
    id: string,
    body: UpdateParentDto,
  ): Promise<ParentResponseDto> {
    const { notifications, ...fields } = body;
    if (notifications) requirePatch(notifications);
    else requirePatch(fields);
    const parent = requireRecord(
      await this.parents.update(actor.schoolId, id, body),
      'Parent',
    );
    return (await this.withChildren(actor, [parent]))[0];
  }

  async remove(actor: SchoolActor, id: string): Promise<void> {
    requireRecord(await this.parents.remove(actor.schoolId, id), 'Parent');
  }

  private async withChildren(actor: SchoolActor, parents: Parent[]) {
    const students = await this.parents.childrenFor(actor.schoolId, parents);
    const children = new Map<string, ParentResponseDto['children']>();
    for (const student of students) {
      const summary = {
        id: student._id.toHexString(),
        name: student.name,
        class: student.class,
        section: student.section,
      };
      for (const parentId of student.parentIds) {
        const id = parentId.toHexString();
        const group = children.get(id) ?? [];
        group.push(summary);
        children.set(id, group);
      }
    }
    return parents.map((parent) =>
      toParentResponseDto(parent, children.get(parent._id.toHexString())),
    );
  }
}
