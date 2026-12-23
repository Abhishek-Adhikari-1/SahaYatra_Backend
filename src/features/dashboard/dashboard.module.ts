import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BUS_MODEL, busSchema } from '../buses/entities/buses.entity.js';
import {
  DEVICE_MODEL,
  deviceSchema,
} from '../devices/entities/devices.entity.js';
import {
  PARENT_MODEL,
  parentSchema,
} from '../parents/entities/parents.entity.js';
import {
  STUDENT_MODEL,
  studentSchema,
} from '../students/entities/students.entity.js';
import {
  DRIVER_MODEL,
  driverSchema,
} from '../drivers/entities/drivers.entity.js';
import { USER_MODEL, userSchema } from '../users/entities/users.entity.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { DashboardRepository } from './repository/dashboard.repository.js';
import { DashboardPolicy } from './policies/dashboard.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BUS_MODEL, schema: busSchema },
      { name: DEVICE_MODEL, schema: deviceSchema },
      { name: PARENT_MODEL, schema: parentSchema },
      { name: STUDENT_MODEL, schema: studentSchema },
      { name: DRIVER_MODEL, schema: driverSchema },
      { name: USER_MODEL, schema: userSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, DashboardRepository, DashboardPolicy],
})
export class DashboardModule {}
