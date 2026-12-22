import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DevicesPolicy } from './policies/devices.policy.js';
import { DeviceIdDto } from './dto/device-id.dto.js';
import { CreateDeviceDto } from './dto/create-device.dto.js';
import { UpdateDeviceDto } from './dto/update-device.dto.js';
import { ListDevicesDto } from './dto/list-devices.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { DeviceResponseDto } from './dto/device-response.dto.js';
import { DevicesService } from './devices.service.js';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  @Can(DevicesPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListDevicesDto,
  ): Promise<PageDto<DeviceResponseDto>> {
    return this.devicesService.list(actor, query);
  }

  @Get(':id')
  @Can(DevicesPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DeviceIdDto,
  ): Promise<DeviceResponseDto> {
    return this.devicesService.findOne(actor, id);
  }

  @Post()
  @Can(DevicesPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateDeviceDto,
  ): Promise<DeviceResponseDto> {
    return this.devicesService.create(actor, body);
  }

  @Patch(':id')
  @Can(DevicesPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DeviceIdDto,
    @Body() body: UpdateDeviceDto,
  ): Promise<DeviceResponseDto> {
    return this.devicesService.update(actor, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(DevicesPolicy, 'delete')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DeviceIdDto,
  ): Promise<void> {
    return this.devicesService.remove(actor, id);
  }
}
