import { Injectable } from '@nestjs/common';
import {
  hasPermission,
  type SchoolActor,
} from '../../core/authorization/permissions.js';
import { ONLINE_WINDOW_MS } from '../devices/devices.constants.js';
import type { DashboardSummaryDto } from './dto/dashboard-summary.dto.js';
import { DashboardRepository } from './repository/dashboard.repository.js';

@Injectable()
export class DashboardService {
  constructor(private readonly dashboard: DashboardRepository) {}

  async summary(actor: SchoolActor): Promise<DashboardSummaryDto> {
    const { schoolId } = actor;
    const [fleet, totalUsers, totalDrivers, totalParents, totalStudents] =
      await Promise.all([
        this.dashboard.fleet(schoolId, new Date(Date.now() - ONLINE_WINDOW_MS)),
        this.dashboard.countUsers(schoolId),
        hasPermission(actor, 'drivers:read')
          ? this.dashboard.countDrivers(schoolId)
          : undefined,
        hasPermission(actor, 'parents:read')
          ? this.dashboard.countParents(schoolId)
          : undefined,
        hasPermission(actor, 'students:read')
          ? this.dashboard.countStudents(schoolId)
          : undefined,
      ]);
    return { ...fleet, totalUsers, totalDrivers, totalParents, totalStudents };
  }
}
