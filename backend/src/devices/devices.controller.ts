import { Body, Controller, Get, Header, Post, Put, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation } from '@nestjs/swagger';
import { User } from '../entities/user.entity.js';
import { CurrentUser, DeviceAuthGuard } from './device-auth.guard.js';
import {
  DeviceLinkCodeResponse, DeviceResponse, LinkDeviceDto, SavedSocialLinksResponse,
  ShareCodeResponse, SocialLinksDto, SocialLinksResponse,
} from './devices.dto.js';
import { DevicesService } from './devices.service.js';

@Controller()
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @UseGuards(DeviceAuthGuard)
  @Get('me/social-links')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'getSocialLinks' })
  @ApiOkResponse({ type: SocialLinksResponse })
  socialLinks(@CurrentUser() user: User) {
    return { socialLinks: user.socialLinks };
  }

  @UseGuards(DeviceAuthGuard)
  @Put('me/social-links')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'saveSocialLinks' })
  @ApiOkResponse({ type: SavedSocialLinksResponse })
  updateSocialLinks(@CurrentUser() user: User, @Body() links: SocialLinksDto) {
    return this.devices.updateSocialLinks(user, { ...links });
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('devices')
  @ApiOperation({ operationId: 'registerDevice' })
  @ApiCreatedResponse({ type: DeviceResponse })
  register() {
    return this.devices.register();
  }

  @UseGuards(DeviceAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  @Post('me/device-link-code')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'createDeviceLinkCode' })
  @ApiCreatedResponse({ type: DeviceLinkCodeResponse })
  createLinkCode(@CurrentUser() user: User) {
    return this.devices.createLinkCode(user);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Header('Cache-Control', 'no-store')
  @Post('devices/link')
  @ApiOperation({ operationId: 'linkDevice' })
  @ApiCreatedResponse({ type: DeviceResponse })
  link(@Body() { code }: LinkDeviceDto) {
    return this.devices.linkDevice(code);
  }

  @UseGuards(DeviceAuthGuard)
  @Header('Cache-Control', 'no-store')
  @Get('me/share-code')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'getShareCode' })
  @ApiOkResponse({ type: ShareCodeResponse })
  shareCode(@CurrentUser() user: User) {
    return { shareCode: user.shareCode };
  }

  @UseGuards(DeviceAuthGuard)
  @Post('me/share-code/regenerate')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'regenerateShareCode' })
  @ApiCreatedResponse({ type: ShareCodeResponse })
  regenerate(@CurrentUser() user: User) {
    return this.devices.regenerateCode(user);
  }
}
