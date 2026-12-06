import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import { User } from '../entities/user.entity.js';
import { CurrentUser, DeviceAuthGuard } from './device-auth.guard.js';
import { DevicesService } from './devices.service.js';

class SocialLinksDto {
  @IsOptional() @IsString() @MaxLength(2048) telegram?: string;
  @IsOptional() @IsString() @MaxLength(2048) vk?: string;
  @IsOptional() @IsString() @MaxLength(2048) discord?: string;
  @IsOptional() @IsString() @MaxLength(2048) steam?: string;
  @IsOptional() @IsString() @MaxLength(2048) whatsapp?: string;
}

@Controller()
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @UseGuards(DeviceAuthGuard)
  @Get('me/social-links')
  socialLinks(@CurrentUser() user: User) {
    return { socialLinks: user.socialLinks };
  }

  @UseGuards(DeviceAuthGuard)
  @Put('me/social-links')
  updateSocialLinks(@CurrentUser() user: User, @Body() links: SocialLinksDto) {
    return this.devices.updateSocialLinks(user, { ...links });
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('devices')
  register() {
    return this.devices.register();
  }

  @UseGuards(DeviceAuthGuard)
  @Post('me/share-code/regenerate')
  regenerate(@CurrentUser() user: User) {
    return this.devices.regenerateCode(user);
  }
}
