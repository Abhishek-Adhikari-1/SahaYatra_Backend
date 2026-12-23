import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { Module } from '@nestjs/common';
import { AppConfigModule } from './core/config/app-config.module.js';
import { HealthModule } from './features/health/health.module.js';
import { UsersModule } from './features/users/users.module.js';
import { MongoModule } from './core/infrastructure/mongo/mongo.module.js';
import { PlatformAdminsModule } from './features/platform_admins/platform_admins.module.js';
import { SchoolsModule } from './features/schools/schools.module.js';
import { AuthModule } from './features/auth/auth.module.js';
import { BusesModule } from './features/buses/buses.module.js';
import { DashboardModule } from './features/dashboard/dashboard.module.js';
import { DriversModule } from './features/drivers/drivers.module.js';
import { DevicesModule } from './features/devices/devices.module.js';
import { ParentsModule } from './features/parents/parents.module.js';
import { StudentsModule } from './features/students/students.module.js';

@Module({
  imports: [
    AppConfigModule,
    AuthenticationModule.forRoot({}),
    AuthorizationModule.forRoot(),
    MongoModule,
    HealthModule,
    BusesModule,
    UsersModule,
    PlatformAdminsModule,
    SchoolsModule,
    DevicesModule,
    DriversModule,
    DashboardModule,
    ParentsModule,
    StudentsModule,
    AuthModule,
  ],
})
export class AppModule {}
