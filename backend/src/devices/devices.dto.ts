import { ApiExtraModels, ApiProperty, ApiPropertyOptional, getSchemaPath } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const LINK_CODE_RE = /^[a-fA-F0-9]{16}$/;

export class SocialLinksDto {
  @ApiPropertyOptional({ maxLength: 2048 }) @IsOptional() @IsString() @MaxLength(2048) telegram?: string;
  @ApiPropertyOptional({ maxLength: 2048 }) @IsOptional() @IsString() @MaxLength(2048) vk?: string;
  @ApiPropertyOptional({ maxLength: 2048 }) @IsOptional() @IsString() @MaxLength(2048) discord?: string;
  @ApiPropertyOptional({ maxLength: 2048 }) @IsOptional() @IsString() @MaxLength(2048) steam?: string;
  @ApiPropertyOptional({ maxLength: 2048 }) @IsOptional() @IsString() @MaxLength(2048) whatsapp?: string;
}

export class LinkDeviceDto {
  @ApiProperty({ pattern: LINK_CODE_RE.source })
  @IsString() @Matches(LINK_CODE_RE) code!: string;
}

export class ShareCodeResponse {
  @ApiProperty()
  shareCode: string;
}

export class DeviceResponse extends ShareCodeResponse {
  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty()
  token: string;
}

export class DeviceLinkCodeResponse {
  @ApiProperty()
  code: string;

  @ApiProperty({ type: 'string', format: 'date-time' })
  expiresAt: Date;
}

export class SavedSocialLinksResponse {
  @ApiProperty({ type: () => SocialLinksDto })
  socialLinks: SocialLinksDto;
}

@ApiExtraModels(SocialLinksDto)
export class SocialLinksResponse {
  @ApiProperty({ oneOf: [{ $ref: getSchemaPath(SocialLinksDto) }, { type: 'null' }] })
  socialLinks: SocialLinksDto | null;
}
