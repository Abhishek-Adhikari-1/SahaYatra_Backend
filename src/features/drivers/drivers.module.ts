import { BUS_MODEL, busSchema } from '../buses/entities/buses.entity.js';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DriversController } from './drivers.controller.js';
import { DRIVER_MODEL, driverSchema } from './entities/drivers.entity.js';
import { DriversRepository } from './repository/drivers.repository.js';
import { DriversService } from './drivers.service.js';
import { DriversPolicy } from './policies/drivers.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BUS_MODEL, schema: busSchema, waitForModelInit: true },
      { name: DRIVER_MODEL, schema: driverSchema, waitForModelInit: true },
    ]),
  ],
  controllers: [DriversController],
  providers: [DriversPolicy, DriversRepository, DriversService],
})
export class DriversModule {}
