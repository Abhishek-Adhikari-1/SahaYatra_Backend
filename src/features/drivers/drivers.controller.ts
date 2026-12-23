import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Header,
  Put,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { DriversPolicy } from './policies/drivers.policy.js';
import { DriverIdDto } from './dto/driver-id.dto.js';
import { CreateDriverDto } from './dto/create-driver.dto.js';
import { UpdateDriverDto } from './dto/update-driver.dto.js';
import { ListDriversDto } from './dto/list-drivers.dto.js';
import type { SchoolActor } from '../../core/authorization/permissions.js';
import type { PageDto } from '../../core/dto/list.dto.js';
import { SetDriverBusDto } from './dto/set-driver-bus.dto.js';
import type {
  DriverResponseDto,
  DriverWithPinResponseDto,
  PinResponseDto,
} from './dto/driver-response.dto.js';
import { DriversService } from './drivers.service.js';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  @Can(DriversPolicy, 'read')
  list(
    @CurrentUser() actor: SchoolActor,
    @Query() query: ListDriversDto,
  ): Promise<PageDto<DriverResponseDto>> {
    return this.driversService.list(actor, query);
  }

  @Get(':id')
  @Can(DriversPolicy, 'read')
  findOne(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DriverIdDto,
  ): Promise<DriverResponseDto> {
    return this.driversService.findOne(actor, id);
  }

  @Post(':id/reset-pin')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Can(DriversPolicy, 'update')
  resetPin(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DriverIdDto,
  ): Promise<PinResponseDto> {
    return this.driversService.resetPin(actor, id);
  }

  @Put(':id/bus')
  @Can(DriversPolicy, 'update')
  setBus(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DriverIdDto,
    @Body() { defaultBusId }: SetDriverBusDto,
  ): Promise<DriverResponseDto> {
    return this.driversService.update(actor, id, { defaultBusId });
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @Can(DriversPolicy, 'create')
  create(
    @CurrentUser() actor: SchoolActor,
    @Body() body: CreateDriverDto,
  ): Promise<DriverWithPinResponseDto> {
    return this.driversService.create(actor, body);
  }

  @Patch(':id')
  @Can(DriversPolicy, 'update')
  update(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DriverIdDto,
    @Body() body: UpdateDriverDto,
  ): Promise<DriverResponseDto> {
    return this.driversService.update(actor, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(DriversPolicy, 'delete')
  remove(
    @CurrentUser() actor: SchoolActor,
    @Param() { id }: DriverIdDto,
  ): Promise<void> {
    return this.driversService.remove(actor, id);
  }
}
