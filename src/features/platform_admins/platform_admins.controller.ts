import { Body, Controller, Post } from '@nestjs/common';
import { CreatePlatformAdminDto } from './dto/create-platform-admin.dto.js';
import type { CreatePlatformAdminResponseDto } from './dto/create-platform-admin-response.dto.js';
import { PlatformAdminsService } from './platform_admins.service.js';

@Controller('platform-admins')
export class PlatformAdminsController {
  constructor(private readonly platformAdmins: PlatformAdminsService) {}

  @Post()
  create(
    @Body() body: CreatePlatformAdminDto,
  ): Promise<CreatePlatformAdminResponseDto> {
    return this.platformAdmins.create(body);
  }
}
