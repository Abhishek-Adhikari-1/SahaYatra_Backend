import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'argon2';
import { mongo, type Model } from 'mongoose';
import type { CreatePlatformAdminDto } from './dto/create-platform-admin.dto.js';
import type { CreatePlatformAdminResponseDto } from './dto/create-platform-admin-response.dto.js';
import {
  PLATFORM_ADMIN_MODEL,
  type PlatformAdminRecord,
} from './entities/platform_admin.entity.js';
import { toCreatePlatformAdminResponseDto } from './mappers/platform_admins.mapper.js';

@Injectable()
export class PlatformAdminsService {
  constructor(
    @InjectModel(PLATFORM_ADMIN_MODEL)
    private readonly admins: Model<PlatformAdminRecord>,
  ) {}

  async create({
    name,
    email,
    password,
  }: CreatePlatformAdminDto): Promise<CreatePlatformAdminResponseDto> {
    const passwordHash = await hash(password);

    try {
      const admin = await this.admins.create({ name, email, passwordHash });

      return toCreatePlatformAdminResponseDto(admin);
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'A platform admin with this email already exists',
        );
      }

      throw error;
    }
  }
}
