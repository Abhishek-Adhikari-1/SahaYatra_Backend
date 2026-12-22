import {
  DEVICE_MODEL,
  deviceSchema,
} from '../devices/entities/devices.entity.js';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BusesController } from './buses.controller.js';
import { BUS_MODEL, busSchema } from './entities/buses.entity.js';
import { BusesRepository } from './repository/buses.repository.js';
import { BusesService } from './buses.service.js';
import { BusesPolicy } from './policies/buses.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DEVICE_MODEL, schema: deviceSchema, waitForModelInit: true },
      { name: BUS_MODEL, schema: busSchema, waitForModelInit: true },
    ]),
  ],
  controllers: [BusesController],
  providers: [BusesPolicy, BusesRepository, BusesService],
})
export class BusesModule {}
