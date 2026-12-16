import type { SCHOOL_TIMEZONE, SchoolPlan } from '../schools.constants.js';
import type { SchoolLocationDto } from './school-location.dto.js';

export class SchoolResponseDto {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  timezone: typeof SCHOOL_TIMEZONE;
  location: SchoolLocationDto;
  geofenceRadiusM: number;
  plan: SchoolPlan;
  createdAt: string;
  updatedAt: string;
}
