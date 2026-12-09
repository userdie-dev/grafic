import type { SaveShiftSeriesDto, ShiftDto } from "./generated/dto";

export type {
  DeleteResponse as DeleteResult,
  DeviceLinkCodeResponse as DeviceLinkCode,
  DeviceResponse as Device,
  FriendScheduleResponse as FriendSchedule,
  ScheduleResponse as MySchedule,
  ShareCodeResponse as ShareCode,
  ShiftResponse as Shift,
  ShiftTimingDto as ShiftTiming,
  SocialLinksDto as SocialLinks,
  SubscriptionResponse as Subscription,
} from "./generated/dto";

export type ShiftClock = Pick<ShiftDto, "date" | "start" | "end">;
export type ShiftInput = Omit<ShiftDto, "timing">;
export type ShiftSeriesInput = Omit<SaveShiftSeriesDto, "timing">;
