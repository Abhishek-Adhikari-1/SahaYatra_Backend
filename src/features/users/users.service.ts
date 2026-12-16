import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'argon2';
import type { ClientSession } from 'mongoose';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { CreateUserResponseDto } from './dto/create-user-response.dto.js';
import { UsersRepository } from './repository/users.repository.js';
import type { NewUser } from './entities/users.entity.js';
import { toCreateUserResponseDto } from './mappers/users.mapper.js';
import { SCHOOL_SUPER_ADMIN_ROLE, type SchoolUserRole } from './user-roles.js';

const EMAIL_IN_USE = 'The user email is already in use';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async create({
    schoolId,
    name,
    email,
    password,
    role,
  }: CreateUserDto): Promise<CreateUserResponseDto> {
    const id = await this.users.findSchoolId(schoolId);
    if (!id) throw new NotFoundException('School not found');

    await this.ensureEmailAvailable(email);
    const passwordHash = await hash(password);

    return this.save({ schoolId: id, name, email, passwordHash }, role);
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

    if (!user) throw new ConflictException(EMAIL_IN_USE);

    return toCreateUserResponseDto(user, role);
  }
}
