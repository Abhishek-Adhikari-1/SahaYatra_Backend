import { Module } from '@nestjs/common';
import { AppConfigModule } from './core/config/app-config.module.js';
import { HealthModule } from './features/health/health.module.js';
import { UsersModule } from './features/users/users.module.js';

@Module({
  imports: [AppConfigModule, HealthModule, UsersModule],
})
export class AppModule {}
