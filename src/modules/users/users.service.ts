import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateUser, UpdateUser } from './dto/users.schema.js';

export type User = Readonly<CreateUser & { id: number }>;

@Injectable()
export class UsersService {
  private readonly users = new Map<number, User>();
  private nextId = 1;

  findAll(): User[] {
    return Array.from(this.users.values());
  }

  findOne(id: number): User {
    const user = this.users.get(id);
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    return user;
  }

  create(input: CreateUser): User {
    this.checkEmailAvailability(input.email);

    const user = { ...input, id: this.nextId };
    this.users.set(user.id, user);
    this.nextId += 1;
    return user;
  }

  update(id: number, input: UpdateUser): User {
    const current = this.findOne(id);
    if (input.email !== undefined) this.checkEmailAvailability(input.email, id);

    const updated = { ...current, ...input };
    this.users.set(id, updated);
    return updated;
  }

  remove(id: number): void {
    if (!this.users.delete(id)) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }

  private checkEmailAvailability(email: string, currentId?: number): void {
    for (const user of this.users.values()) {
      if (user.email === email && user.id !== currentId) {
        throw new ConflictException('A user with this email already exists');
      }
    }
  }
}
