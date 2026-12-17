import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  PLATFORM_ADMIN_MODEL,
  platformAdminSchema,
} from './entities/platform_admin.entity.js';
import { PlatformAdminsController } from './platform_admins.controller.js';
import { PlatformAdminsService } from './platform_admins.service.js';
import { PlatformAdminsPolicy } from './policies/platform_admins.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PLATFORM_ADMIN_MODEL,
        schema: platformAdminSchema,
        waitForModelInit: true,
      },
    ]),
  ],
  controllers: [PlatformAdminsController],
  providers: [PlatformAdminsPolicy, PlatformAdminsService],
  exports: [MongooseModule],
})
export class PlatformAdminsModule {}
