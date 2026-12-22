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
    return { ...page, items: page.items.map(toParentResponseDto) };
  }

  async findOne(actor: SchoolActor, id: string): Promise<ParentResponseDto> {
    return toParentResponseDto(
      requireRecord(await this.parents.findById(actor.schoolId, id), 'Parent'),
    );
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
    return toParentResponseDto(
      requireRecord(
        await this.parents.update(actor.schoolId, id, body),
        'Parent',
      ),
    );
  }

  async remove(actor: SchoolActor, id: string): Promise<void> {
    requireRecord(await this.parents.remove(actor.schoolId, id), 'Parent');
  }
}
