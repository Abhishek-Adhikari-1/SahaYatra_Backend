import type { PageDto } from '../../core/dto/list.dto.js';
import type { ListUsersDto } from './dto/list-users.dto.js';
import type { UserStatus } from './user-roles.js';
import { AuthorizationService } from '@nestjs/authorization';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'argon2';
import type { ClientSession } from 'mongoose';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { CreateUserResponseDto } from './dto/create-user-response.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import type { UserProfileResponseDto } from './dto/user-profile-response.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import { userFields, UsersPolicy } from './policies/users.policy.js';
import { UsersRepository } from './repository/users.repository.js';
import type { NewUser } from './entities/users.entity.js';
import {
  toCreateUserResponseDto,
  toUserProfileResponseDto,
} from './mappers/users.mapper.js';
import { SCHOOL_SUPER_ADMIN_ROLE, type SchoolUserRole } from './user-roles.js';

const EMAIL_IN_USE = 'The user email is already in use';

@Injectable()
export class UsersService {
  constructor(
    private readonly users: UsersRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async create(
    actor: SchoolActor,
    input: CreateUserDto,
  ): Promise<CreateUserResponseDto> {
    await this.authorization.authorize(UsersPolicy, 'createInSchool', actor, {
      schoolId: input.schoolId,
      role: input.role,
    });
    const { name, email, phone, password, role } = input;
    const id = await this.users.findSchoolId(actor.schoolId);
    if (!id) throw new NotFoundException('School not found');

    await this.ensureEmailAvailable(email);
    const passwordHash = await hash(password);

    return this.save({ schoolId: id, name, email, phone, passwordHash }, role);
  }

  async list(
    actor: SchoolActor,
    query: ListUsersDto,
  ): Promise<PageDto<UserProfileResponseDto>> {
    const page = await this.users.list(
      actor.schoolId,
      query,
      actor.role !== 'viewer',
    );
    return {
      ...page,
      items: page.items.map((user) => toUserProfileResponseDto(actor, user)),
    };
  }

  async setStatus(actor: SchoolActor, id: string, status: UserStatus) {
    await this.ensureMember(actor, id);
    const user = await this.users.setStatus(actor.schoolId, id, status);
    if (!user) throw new NotFoundException('Member not found');
    return toUserProfileResponseDto(actor, user);
  }

  async remove(actor: SchoolActor, id: string) {
    await this.ensureMember(actor, id);
    if (!(await this.users.remove(actor.schoolId, id)))
      throw new NotFoundException('Member not found');
  }

  private async ensureMember(actor: SchoolActor, id: string) {
    const user = await this.findInSchool(actor.schoolId, id);
    if (user.role === SCHOOL_SUPER_ADMIN_ROLE)
      throw new ConflictException(
        'The school super admin account is protected',
      );
  }

  async findOne(
    actor: SchoolActor,
    id: string,
  ): Promise<UserProfileResponseDto> {
    const user = await this.findInSchool(actor.schoolId, id);
    return toUserProfileResponseDto(actor, user);
  }

  async update(
    actor: SchoolActor,
    id: string,
    patch: UpdateUserDto,
  ): Promise<UserProfileResponseDto> {
    if (Object.values(patch).every((value) => value === undefined)) {
      throw new BadRequestException('Provide at least one field to update');
    }

    const current = await this.findInSchool(actor.schoolId, id);
    await this.authorization.authorize(
      UsersPolicy,
      'updateProfile',
      actor,
      current,
    );
    userFields.assertWritable(actor, current._id.toHexString(), patch);

    if (patch.role !== undefined && current.role === SCHOOL_SUPER_ADMIN_ROLE) {
      throw new ConflictException(
        'The school super admin role cannot be changed',
      );
    }
    if (patch.email !== undefined && patch.email !== current.email) {
      await this.ensureEmailAvailable(patch.email);
    }

    const user = await this.users.update(
      actor.schoolId,
      id,
      current.role,
      patch,
    );
    if (user === 'email-in-use') throw new ConflictException(EMAIL_IN_USE);
    if (!user)
      throw new ConflictException(
        'User changed or was removed. Reload the profile and try again.',
      );

    return toUserProfileResponseDto(actor, user);
  }

  private async findInSchool(schoolId: string, id: string) {
    const user = await this.users.findById(schoolId, id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createFirstAdmin(input: Omit<NewUser, 'role'>, session: ClientSession) {
    await this.ensureEmailAvailable(input.email, session);
    return this.save(input, SCHOOL_SUPER_ADMIN_ROLE, session);
  }

  private async ensureEmailAvailable(email: string, session?: ClientSession) {
    if (await this.users.emailInUse(email, session)) {
      throw new ConflictException(EMAIL_IN_USE);
    }
  }

  private async save<Role extends SchoolUserRole>(
    input: Omit<NewUser, 'role'>,
    role: Role,
    session?: ClientSession,
  ) {
    const user = await this.users.create({ ...input, role }, session);

    if (user === 'email-in-use') throw new ConflictException(EMAIL_IN_USE);

    return toCreateUserResponseDto(user, role);
  }
}
