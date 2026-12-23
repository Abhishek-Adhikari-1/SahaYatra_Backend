import { ConflictException, Injectable } from '@nestjs/common';
import { hash } from 'argon2';
import { UsersService } from '../users/users.service.js';
import type { CreateSchoolDto } from './dto/create-school.dto.js';
import type { CreateSchoolResponseDto } from './dto/create-school-response.dto.js';
import { requirePatch, requireRecord } from '../../core/validation/records.js';
import type { UpdateSchoolDto } from './dto/update-school.dto.js';
import {
  toCreateSchoolResponseDto,
  toSchoolResponseDto,
} from './mappers/schools.mapper.js';
import { SchoolsRepository } from './repository/schools.repository.js';

const NAME_IN_USE = 'A school with this name already exists';

@Injectable()
export class SchoolsService {
  constructor(
    private readonly schools: SchoolsRepository,
    private readonly users: UsersService,
  ) {}

  async create({
    admin,
    ...fields
  }: CreateSchoolDto): Promise<CreateSchoolResponseDto> {
    if (await this.schools.nameInUse(fields.name)) {
      throw new ConflictException(NAME_IN_USE);
    }

    const passwordHash = await hash(admin.password);

    return this.schools.transaction(async (session) => {
      const school = await this.schools.create(fields, session);
      if (!school) throw new ConflictException(NAME_IN_USE);

      const firstAdmin = await this.users.createFirstAdmin(
        {
          schoolId: school._id,
          name: admin.name,
          email: admin.email,
          passwordHash,
        },
        session,
      );

      return toCreateSchoolResponseDto(school, firstAdmin);
    });
  }

  async findOne(id: string) {
    return toSchoolResponseDto(
      requireRecord(await this.schools.findById(id), 'School'),
    );
  }
  async update(id: string, patch: UpdateSchoolDto) {
    requirePatch(patch);
    return toSchoolResponseDto(
      requireRecord(await this.schools.update(id, patch), 'School'),
    );
  }
}
