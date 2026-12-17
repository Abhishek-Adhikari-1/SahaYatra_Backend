import { AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { AppConfigModule } from './core/config/app-config.module.js';
import { HealthModule } from './features/health/health.module.js';
import { UsersModule } from './features/users/users.module.js';
import { MongoModule } from './core/infrastructure/mongo/mongo.module.js';
import { PlatformAdminsModule } from './features/platform_admins/platform_admins.module.js';
import { SchoolsModule } from './features/schools/schools.module.js';
import { AuthModule } from './features/auth/auth.module.js';

@Module({
  imports: [
    AppConfigModule,
    AuthenticationModule.forRoot({}),
    MongoModule,
    HealthModule,
    UsersModule,
    PlatformAdminsModule,
    SchoolsModule,
    AuthModule,
  ],
})
export class AppModule {}
