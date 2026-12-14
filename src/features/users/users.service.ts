import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { mongo } from 'mongoose';
import type { CreateUser, UpdateUser } from './dto/users.schema.js';
import type { UserRecord } from './entity/users.mongo-schema.js';
import { UsersRepository } from './entity/users.repository.js';

export type User = Readonly<CreateUser & { id: number }>;

function toUser({ id, name, email, gender }: UserRecord): User {
  return { id, name, email, gender };
}

function rethrowWriteError(error: unknown): never {
  if (error instanceof mongo.MongoServerError && error.code === 11000) {
    const keyPattern: unknown = error.keyPattern;
    if (keyPattern && typeof keyPattern === 'object' && 'email' in keyPattern) {
      throw new ConflictException('A user with this email already exists');
    }
  }
  throw error;
}

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async findAll(): Promise<User[]> {
    return (await this.users.findAll()).map(toUser);
  }

  async findOne(id: number): Promise<User> {
    const user = await this.users.findOne(id);
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    return toUser(user);
  }

  async create(input: CreateUser): Promise<User> {
    try {
      return toUser(await this.users.create(input));
    } catch (error) {
      rethrowWriteError(error);
    }
  }

  async update(id: number, input: UpdateUser): Promise<User> {
    try {
      const user = await this.users.update(id, input);
      if (!user) throw new NotFoundException(`User with ID ${id} not found`);
      return toUser(user);
    } catch (error) {
      rethrowWriteError(error);
    }
  }

  async remove(id: number): Promise<void> {
    if (!(await this.users.remove(id))) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
