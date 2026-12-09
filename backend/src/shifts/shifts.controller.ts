import { Body, Controller, Delete, Get, HttpCode, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { DeleteResponse } from '../api.dto.js';
import { DeviceAuthGuard, CurrentUser } from '../devices/device-auth.guard.js';
import { User } from '../entities/user.entity.js';
import {
  ApiShiftDateRange, MoveScheduleDto, SaveShiftSeriesDto, ScheduleResponse, ShiftResponse, UpsertShiftsDto,
} from './shifts.dto.js';
import { ShiftsService } from './shifts.service.js';

@UseGuards(DeviceAuthGuard)
@ApiBearerAuth()
@Controller('me/shifts')
export class ShiftsController {
  constructor(private readonly shifts: ShiftsService) {}

  @Get()
  @ApiOperation({ operationId: 'getMyShifts' })
  @ApiOkResponse({ type: [ShiftResponse] })
  @ApiShiftDateRange()
  list(@CurrentUser() user: User, @Query('from') from?: string, @Query('to') to?: string) {
    return this.shifts.list(user.id, from, to);
  }

  @Put()
  @ApiOperation({ operationId: 'saveMyShifts' })
  @ApiOkResponse({ type: [ShiftResponse] })
  upsert(@CurrentUser() user: User, @Body() dto: UpsertShiftsDto) {
    return this.shifts.upsert(user.id, dto.shifts);
  }

  @Put('series')
  @HttpCode(204)
  @ApiOperation({ operationId: 'saveMyShiftSeries' })
  @ApiNoContentResponse()
  saveSeries(@CurrentUser() user: User, @Body() dto: SaveShiftSeriesDto) {
    return this.shifts.saveSeries(user.id, dto);
  }

  @Get('schedules')
  @ApiOperation({ operationId: 'getMySchedules' })
  @ApiOkResponse({ type: [ScheduleResponse] })
  schedules(@CurrentUser() user: User) {
    return this.shifts.listSchedules(user.id);
  }

  @Put('schedules/:id')
  @HttpCode(204)
  @ApiOperation({ operationId: 'moveMySchedule' })
  @ApiNoContentResponse()
  moveSchedule(@CurrentUser() user: User, @Param('id') id: string, @Body() dto: MoveScheduleDto) {
    return this.shifts.moveSchedule(user.id, id, dto);
  }

  @Delete('schedules/:id')
  @ApiOperation({ operationId: 'deleteMySchedule' })
  @ApiOkResponse({ type: DeleteResponse })
  removeSchedule(@CurrentUser() user: User, @Param('id') id: string) {
    return this.shifts.removeSchedule(user.id, id);
  }

  @Delete(':id')
  @ApiOperation({ operationId: 'deleteMyShift' })
  @ApiOkResponse({ type: DeleteResponse })
  remove(@CurrentUser() user: User, @Param('id') id: string) {
    return this.shifts.remove(user.id, id);
  }
}
