import { BUS_MODEL, busSchema } from '../buses/entities/buses.entity.js';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DevicesController } from './devices.controller.js';
import { DEVICE_MODEL, deviceSchema } from './entities/devices.entity.js';
import { DevicesRepository } from './repository/devices.repository.js';
import { DevicesService } from './devices.service.js';
import { DevicesPolicy } from './policies/devices.policy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BUS_MODEL, schema: busSchema, waitForModelInit: true },
      { name: DEVICE_MODEL, schema: deviceSchema, waitForModelInit: true },
    ]),
  ],
  controllers: [DevicesController],
  providers: [DevicesPolicy, DevicesRepository, DevicesService],
})
export class DevicesModule {}
