import { SetBusDeviceDto } from './dto/set-bus-device.dto.js';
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
  Put,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BusesPolicy } from './policies/buses.policy.js';
import { BusIdDto } from './dto/bus-id.dto.js';
import { CreateBusDto } from './dto/create-bus.dto.js';
import { UpdateBusDto } from './dto/update-bus.dto.js';
import { ListBusesDto } from './dto/list-buses.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import type { BusResponseDto } from './dto/bus-response.dto.js';
import { BusesService } from './buses.service.js';

@Controller('buses')
export class BusesController {
  constructor(private readonly busesService: BusesService) {}

  @Get()
  @Can(BusesPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListBusesDto,
  ): Promise<PageDto<BusResponseDto>> {
    return this.busesService.list(actor, query);
  }

  @Get(':id')
  @Can(BusesPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: BusIdDto,
  ): Promise<BusResponseDto> {
    return this.busesService.findOne(actor, id);
  }

  @Post()
  @Can(BusesPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateBusDto,
  ): Promise<BusResponseDto> {
    return this.busesService.create(actor, body);
  }

  @Patch(':id')
  @Can(BusesPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: BusIdDto,
    @Body() body: UpdateBusDto,
  ): Promise<BusResponseDto> {
    return this.busesService.update(actor, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(BusesPolicy, 'delete')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: BusIdDto,
  ): Promise<void> {
    return this.busesService.remove(actor, id);
  }
  @Put(':id/device')
  @Can(BusesPolicy, 'update')
  setDevice(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: BusIdDto,
    @Body() body: SetBusDeviceDto,
  ): Promise<BusResponseDto> {
    return this.busesService.setDevice(actor, id, body);
  }
}
