import type { HealthResponseDto } from '../dto/health-response.dto.js';

export function toHealthResponseDto(): HealthResponseDto {
  return { status: 'ok' };
}
