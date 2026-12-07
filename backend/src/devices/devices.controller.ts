import { Body, Controller, Get, Header, Post, Put, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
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

class LinkDeviceDto {
  @IsString() @Matches(/^[a-fA-F0-9]{16}$/) code!: string;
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
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  @Post('me/device-link-code')
  createLinkCode(@CurrentUser() user: User) {
    return this.devices.createLinkCode(user);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  @Post('devices/link')
  link(@Body() { code }: LinkDeviceDto) {
    return this.devices.linkDevice(code);
  }

  @UseGuards(DeviceAuthGuard)
  @Header('Cache-Control', 'no-store')
  @Get('me/share-code')
  shareCode(@CurrentUser() user: User) {
    return { shareCode: user.shareCode };
  }

  @UseGuards(DeviceAuthGuard)
  @Post('me/share-code/regenerate')
  regenerate(@CurrentUser() user: User) {
    return this.devices.regenerateCode(user);
  }
}
