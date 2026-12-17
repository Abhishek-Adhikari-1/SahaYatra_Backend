import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  PLATFORM_ADMIN_MODEL,
  platformAdminSchema,
} from './entities/platform_admin.entity.js';
import { PlatformAdminsController } from './platform_admins.controller.js';
import { PlatformAdminsService } from './platform_admins.service.js';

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
  providers: [PlatformAdminsService],
  exports: [MongooseModule],
})
export class PlatformAdminsModule {}
