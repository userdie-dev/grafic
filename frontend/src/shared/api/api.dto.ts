import type { RecurringShiftRule } from "@/shared/lib/presets";

export type Device = {
  userId: string;
  token: string;
  shareCode: string;
};

export type DeviceLinkCode = {
  code: string;
  expiresAt: string;
};

export type ShiftClock = {
  date: string;
  start: string;
  end: string;
};

export type ShiftTiming = {
  timeZone: string;
  startsAt: string;
  endsAt: string;
};

export type Shift = ShiftClock & {
  id: string;
  userId: string;
  note: string | null;
  timing?: ShiftTiming;
};

export type ShiftInput = ShiftClock & {
  note?: string;
};

export type ShiftSeriesInput = ShiftInput & {
  requestId: string;
  rule: RecurringShiftRule;
  presetName?: string;
};

export type MySchedule = Shift & {
  rule: RecurringShiftRule | null;
  presetName: string | null;
  throughDate: string | null;
};

export type Subscription = {
  id: string;
  subscriberId: string;
  ownerId: string;
};

export type FriendSchedule = Subscription & {
  shifts: Shift[];
  socialLinks?: SocialLinks;
};

export type SocialLinks = Partial<Record<"telegram" | "vk" | "discord" | "steam" | "whatsapp", string>>;

export type ShareCode = {
  shareCode: string;
};

export type DeleteResult = {
  deleted: boolean;
};
