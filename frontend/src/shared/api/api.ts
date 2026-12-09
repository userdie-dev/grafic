import { http } from "./axios";
import { toShiftTiming } from "../lib/tz";
import type {
  DeleteResult,
  Device,
  DeviceLinkCode,
  FriendSchedule,
  MySchedule,
  ShareCode,
  Shift,
  ShiftClock,
  ShiftInput,
  ShiftSeriesInput,
  Subscription,
  SocialLinks,
} from "./api.dto";

export type {
  DeleteResult,
  Device,
  FriendSchedule,
  ShareCode,
  Shift,
  ShiftInput,
  Subscription,
} from "./api.dto";

const dateRange = (from?: string, to?: string) =>
  from && to ? { from, to } : undefined;

/** Register this installation and obtain the bearer token used by all requests. */
export const registerDevice = () =>
  http.post<Device, Device>("/devices");

export const createDeviceLinkCode = () =>
  http.post<DeviceLinkCode, DeviceLinkCode>("/me/device-link-code");

export const linkDevice = (code: string) =>
  http.post<Device, Device>("/devices/link", { code });

export const getShareCode = () =>
  http.get<ShareCode, ShareCode>("/me/share-code");

export const regenerateShareCode = () =>
  http.post<ShareCode, ShareCode>("/me/share-code/regenerate");

export const getSocialLinks = () =>
  http.get<{ socialLinks: SocialLinks | null }, { socialLinks: SocialLinks | null }>("/me/social-links").then((data) => data.socialLinks);

export const saveSocialLinks = (links: SocialLinks) =>
  http.put<{ socialLinks: SocialLinks }, { socialLinks: SocialLinks }>("/me/social-links", links).then((data) => data.socialLinks);

export const getMyShifts = (from?: string, to?: string) =>
  http.get<Shift[], Shift[]>("/me/shifts", { params: dateRange(from, to) });

export const saveMyShifts = (shifts: ShiftInput[]) =>
  http.put<Shift[], Shift[]>("/me/shifts", {
    shifts: shifts.map((shift) => ({ ...shift, timing: toShiftTiming(shift) })),
  });

export const saveMyShiftSeries = (series: ShiftSeriesInput) =>
  http.put<never, void>("/me/shifts/series", { ...series, timing: toShiftTiming(series) });

export const deleteMyShift = (id: string) =>
  http.delete<DeleteResult, DeleteResult>(`/me/shifts/${encodeURIComponent(id)}`);

export const getMySchedules = () =>
  http.get<MySchedule[], MySchedule[]>("/me/shifts/schedules");

export const moveMySchedule = ({ id, timeZone, ...shift }: ShiftClock & { id: string; timeZone?: string }) =>
  http.put<never, void>(`/me/shifts/schedules/${encodeURIComponent(id)}`, {
    date: shift.date,
    timing: toShiftTiming(shift, timeZone),
  });

export const deleteMySchedule = (id: string) =>
  http.delete<DeleteResult, DeleteResult>(`/me/shifts/schedules/${encodeURIComponent(id)}`);

export const getSubscriptions = () =>
  http.get<Subscription[], Subscription[]>("/subscriptions");

export const subscribeToFriend = (code: string) =>
  http.post<Subscription, Subscription>("/subscriptions", { code });

export const unsubscribeFromFriend = (subscriptionId: string) =>
  http.delete<DeleteResult, DeleteResult>(`/subscriptions/${encodeURIComponent(subscriptionId)}`);

/** Returns every subscribed friend and that friend's shifts in one response. */
export const getFriendSchedules = (from?: string, to?: string) =>
  http.get<FriendSchedule[], FriendSchedule[]>("/friends/shifts", {
    params: dateRange(from, to),
  });
