import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';
import { DeleteResponse } from '../api.dto.js';
import { CurrentUser, DeviceAuthGuard } from '../devices/device-auth.guard.js';
import { SocialLinksDto } from '../devices/devices.dto.js';
import { User } from '../entities/user.entity.js';
import { ApiShiftDateRange, ShiftResponse } from '../shifts/shifts.dto.js';
import { SubscriptionsService } from './subscriptions.service.js';

class SubscribeDto {
  @ApiProperty({ minLength: 4, maxLength: 6 })
  @IsString()
  @Length(4, 6)
  code: string;
}

class SubscriptionResponse {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  subscriberId: string;

  @ApiProperty({ format: 'uuid' })
  ownerId: string;
}

class FriendScheduleResponse extends SubscriptionResponse {
  @ApiProperty({ type: () => [ShiftResponse] })
  shifts: ShiftResponse[];

  @ApiProperty({ type: () => SocialLinksDto })
  socialLinks: SocialLinksDto;
}

@UseGuards(DeviceAuthGuard)
@ApiBearerAuth()
@Controller()
export class SubscriptionsController {
  constructor(private readonly subs: SubscriptionsService) {}

  // short codes are guessable, so brute force is rate-limited
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('subscriptions')
  @ApiOperation({ operationId: 'subscribeToFriend' })
  @ApiCreatedResponse({ type: SubscriptionResponse })
  subscribe(@CurrentUser() user: User, @Body() dto: SubscribeDto) {
    return this.subs.subscribe(user, dto.code);
  }

  @Get('subscriptions')
  @ApiOperation({ operationId: 'getSubscriptions' })
  @ApiOkResponse({ type: [SubscriptionResponse] })
  list(@CurrentUser() user: User) {
    return this.subs.list(user);
  }

  @Delete('subscriptions/:id')
  @ApiOperation({ operationId: 'unsubscribeFromFriend' })
  @ApiOkResponse({ type: DeleteResponse })
  unsubscribe(@CurrentUser() user: User, @Param('id') id: string) {
    return this.subs.unsubscribe(user, id);
  }

  @Get('friends/shifts')
  @ApiOperation({ operationId: 'getFriendSchedules' })
  @ApiOkResponse({ type: [FriendScheduleResponse] })
  @ApiShiftDateRange()
  friendShifts(
    @CurrentUser() user: User,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.subs.friendShifts(user, from, to);
  }
}
