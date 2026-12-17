import { Public } from '@nestjs/authentication';
import { Controller, Get } from '@nestjs/common';
import type { HealthResponseDto } from './dto/health-response.dto.js';
import { toHealthResponseDto } from './mappers/health.mapper.js';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check(): HealthResponseDto {
    return toHealthResponseDto();
  }
}
