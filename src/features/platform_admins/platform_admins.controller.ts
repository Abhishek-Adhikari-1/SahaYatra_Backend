import { Body, Controller, Post } from '@nestjs/common';
import {
  createPlatformAdminSchema,
  type CreatePlatformAdminDto,
  type CreatePlatformAdminResponseDto,
} from './dto/platform_admins.schema.js';
import { PlatformAdminsService } from './platform_admins.service.js';

@Controller('platform-admins')
export class PlatformAdminsController {
  constructor(private readonly platformAdmins: PlatformAdminsService) {}

  @Post()
  create(
    @Body({ schema: createPlatformAdminSchema }) body: CreatePlatformAdminDto,
  ): Promise<CreatePlatformAdminResponseDto> {
    return this.platformAdmins.create(body);
  }
}
