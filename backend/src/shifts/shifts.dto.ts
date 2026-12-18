import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import { ApiExtraModels, ApiProperty, ApiPropertyOptional, ApiQuery, getSchemaPath } from '@nestjs/swagger';
import {
  ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsObject, IsOptional,
  IsISO8601, IsString, IsTimeZone, IsUUID, Matches, Max, MaxLength, Min, ValidateIf, ValidateNested,
} from 'class-validator';
import type { ShiftRule } from '../entities/shift.entity.js';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const ApiShiftDateRange = () => applyDecorators(
  ApiQuery({ name: 'from', required: false, schema: { type: 'string', format: 'date' } }),
  ApiQuery({ name: 'to', required: false, schema: { type: 'string', format: 'date' } }),
);

export class ShiftTimingDto {
  @ApiProperty({ example: 'Europe/Moscow' })
  @IsTimeZone()
  timeZone: string;

  @ApiProperty({ format: 'date-time' })
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/)
  startsAt: string;

  @ApiProperty({ format: 'date-time' })
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/)
  endsAt: string;
}

export class MoveScheduleDto {
  @ApiProperty({ format: 'date', pattern: DATE_RE.source })
  @Matches(DATE_RE, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @ApiPropertyOptional({ type: () => ShiftTimingDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ShiftTimingDto)
  timing?: ShiftTimingDto;
}

export class ShiftDto extends MoveScheduleDto {
  @ApiProperty({ pattern: TIME_RE.source, example: '09:00' })
  @Matches(TIME_RE, { message: 'start must be HH:mm' })
  start: string;

  @ApiProperty({ pattern: TIME_RE.source, example: '18:00' })
  @Matches(TIME_RE, { message: 'end must be HH:mm' })
  end: string;

  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

export class UpsertShiftsDto {
  @ApiProperty({ type: () => [ShiftDto], maxItems: 366 })
  @IsArray()
  @ArrayMaxSize(366)
  @ValidateNested({ each: true })
  @Type(() => ShiftDto)
  shifts: ShiftDto[];
}

class WeeklyShiftRule {
  @ApiProperty({ enum: ['weekly'] })
  type: 'weekly';
}

class CycleShiftRule {
  @ApiProperty({ enum: ['cycle'] })
  type: 'cycle';

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 30 })
  work: number;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: 30 })
  off: number;
}

class WeekdaysShiftRule {
  @ApiProperty({ enum: ['weekdays'] })
  type: 'weekdays';

  @ApiProperty({
    type: 'array',
    items: { type: 'integer', minimum: 0, maximum: 6 },
    minItems: 1,
    maxItems: 7,
    uniqueItems: true,
  })
  days: number[];
}

const shiftRuleModels = [WeeklyShiftRule, CycleShiftRule, WeekdaysShiftRule];
const shiftRuleSchemas = shiftRuleModels.map((model) => ({ $ref: getSchemaPath(model) }));

class ShiftRuleDto {
  @IsIn(['weekly', 'cycle', 'weekdays'])
  type: ShiftRule['type'];

  @ValidateIf((rule: ShiftRuleDto) => rule.type === 'cycle')
  @IsInt()
  @Min(1)
  @Max(30)
  work: number;

  @ValidateIf((rule: ShiftRuleDto) => rule.type === 'cycle')
  @IsInt()
  @Min(1)
  @Max(30)
  off: number;

  @ValidateIf((rule: ShiftRuleDto) => rule.type === 'weekdays')
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(7)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  days: number[];

  toRule(): ShiftRule {
    if (this.type === 'cycle') return { type: this.type, work: this.work, off: this.off };
    if (this.type === 'weekdays') return { type: this.type, days: this.days };
    return { type: this.type };
  }
}

@ApiExtraModels(...shiftRuleModels)
export class SaveShiftSeriesDto extends ShiftDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  requestId: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  presetName?: string;

  @ApiPropertyOptional({ type: Boolean, description: 'Include matching weekend and public holiday dates. Omit to preserve legacy behavior.' })
  @ValidateIf((dto: SaveShiftSeriesDto) => dto.includeDaysOff !== undefined)
  @IsBoolean()
  includeDaysOff?: boolean;

  @ApiProperty({ type: Object, oneOf: shiftRuleSchemas })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ShiftRuleDto)
  rule: ShiftRuleDto;
}

export class ShiftResponse extends MoveScheduleDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ format: 'uuid' })
  userId: string;

  @ApiProperty({ pattern: TIME_RE.source })
  start: string;

  @ApiProperty({ pattern: TIME_RE.source })
  end: string;

  @ApiProperty({ oneOf: [{ type: 'string' }, { type: 'null' }] })
  note: string | null;
}

@ApiExtraModels(...shiftRuleModels)
export class ScheduleResponse extends ShiftResponse {
  @ApiProperty({ oneOf: [...shiftRuleSchemas, { type: 'null' }] })
  rule: ShiftRule | null;

  @ApiProperty({ oneOf: [{ type: 'string' }, { type: 'null' }] })
  presetName: string | null;

  @ApiProperty({ oneOf: [{ type: 'string', format: 'date' }, { type: 'null' }] })
  throughDate: string | null;
}
