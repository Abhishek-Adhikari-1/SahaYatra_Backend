import { Module } from '@nestjs/common';
import { AppConfigModule } from './core/config/app-config.module.js';
import { HealthModule } from './features/health/health.module.js';
import { UsersModule } from './features/users/users.module.js';
import { MongoModule } from './core/infrastructure/mongo/mongo.module.js';

@Module({
  imports: [AppConfigModule, MongoModule, HealthModule, UsersModule],
})
export class AppModule {}
