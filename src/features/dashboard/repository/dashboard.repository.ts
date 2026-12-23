import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { BUS_MODEL, type Bus } from '../../buses/entities/buses.entity.js';
import {
  DEVICE_MODEL,
  type Device,
} from '../../devices/entities/devices.entity.js';
import {
  PARENT_MODEL,
  type Parent,
} from '../../parents/entities/parents.entity.js';
import {
  STUDENT_MODEL,
  type Student,
} from '../../students/entities/students.entity.js';
import {
  DRIVER_MODEL,
  type Driver,
} from '../../drivers/entities/drivers.entity.js';
import { USER_MODEL, type User } from '../../users/entities/users.entity.js';

@Injectable()
export class DashboardRepository {
  constructor(
    @InjectModel(BUS_MODEL) private readonly buses: Model<Bus>,
    @InjectModel(DEVICE_MODEL) private readonly devices: Model<Device>,
    @InjectModel(PARENT_MODEL) private readonly parents: Model<Parent>,
    @InjectModel(STUDENT_MODEL) private readonly students: Model<Student>,
    @InjectModel(DRIVER_MODEL) private readonly drivers: Model<Driver>,
    @InjectModel(USER_MODEL) private readonly users: Model<User>,
  ) {}

  async fleet(schoolId: string, onlineSince: Date) {
    const [totalBuses, activeBuses, totalDevices, onlineDevices] =
      await Promise.all([
        this.buses.countDocuments({ schoolId }),
        this.buses.countDocuments({ schoolId, status: 'active' }),
        this.devices.countDocuments({ schoolId }),
        this.devices.countDocuments({
          schoolId,
          lastSeenAt: { $gt: onlineSince },
        }),
      ]);
    return { totalBuses, activeBuses, totalDevices, onlineDevices };
  }

  countUsers(schoolId: string) {
    return this.users.countDocuments({ schoolId }).exec();
  }
  countParents(schoolId: string) {
    return this.parents.countDocuments({ schoolId }).exec();
  }
  countStudents(schoolId: string) {
    return this.students.countDocuments({ schoolId }).exec();
  }
  countDrivers(schoolId: string) {
    return this.drivers.countDocuments({ schoolId }).exec();
  }
}
