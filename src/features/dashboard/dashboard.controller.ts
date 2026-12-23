import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Controller, Get, Header } from '@nestjs/common';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import { DashboardService } from './dashboard.service.js';
import type { DashboardSummaryDto } from './dto/dashboard-summary.dto.js';
import { DashboardPolicy } from './policies/dashboard.policy.js';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('summary')
  @Can(DashboardPolicy, 'read')
  @Header('Cache-Control', 'no-store')
  summary(@CurrentUser() actor: SchoolActor): Promise<DashboardSummaryDto> {
    return this.dashboard.summary(actor);
  }
}
