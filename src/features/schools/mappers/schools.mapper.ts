import type { CreateSchoolResponseDto } from '../dto/create-school-response.dto.js';
import type { School } from '../entities/schools.entity.js';

export function toCreateSchoolResponseDto(
  school: School,
  admin: CreateSchoolResponseDto['admins'][number],
): CreateSchoolResponseDto {
  return { school: toSchoolResponseDto(school), admins: [admin] };
}

export function toSchoolResponseDto(
  school: School,
): CreateSchoolResponseDto['school'] {
  const [lng, lat] = school.location.coordinates;

  return {
    id: school._id.toHexString(),
    name: school.name,
    address: school.address,
    phone: school.phone,
    timezone: school.timezone,
    location: { lat, lng },
    geofenceRadiusM: school.geofenceRadiusM,
    plan: school.plan,
    createdAt: school.createdAt.toISOString(),
    updatedAt: school.updatedAt.toISOString(),
  };
}
