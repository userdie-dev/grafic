import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsDefined, IsIn, IsInt, IsObject, IsOptional,
  IsISO8601, IsString, IsTimeZone, IsUUID, Matches, Max, MaxLength, Min, ValidateIf, ValidateNested,
} from 'class-validator';
import type { ShiftRule } from '../entities/shift.entity.js';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export class ShiftTimingDto {
  @IsTimeZone()
  timeZone: string;

  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/)
  startsAt: string;

  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/)
  endsAt: string;
}

export class MoveScheduleDto {
  @Matches(DATE_RE, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ShiftTimingDto)
  timing?: ShiftTimingDto;
}

export class ShiftDto extends MoveScheduleDto {
  @Matches(TIME_RE, { message: 'start must be HH:mm' })
  start: string;

  @Matches(TIME_RE, { message: 'end must be HH:mm' })
  end: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

export class UpsertShiftsDto {
  @IsArray()
  @ArrayMaxSize(366)
  @ValidateNested({ each: true })
  @Type(() => ShiftDto)
  shifts: ShiftDto[];
}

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

export class SaveShiftSeriesDto extends ShiftDto {
  @IsUUID('4')
  requestId: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  presetName?: string;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ShiftRuleDto)
  rule: ShiftRuleDto;
}
