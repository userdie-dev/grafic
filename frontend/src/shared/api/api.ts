import { http } from "./axios";
import type {
  DeleteResult,
  Device,
  FriendSchedule,
  ShareCode,
  Shift,
  ShiftInput,
  Subscription,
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
export const registerDevice = async () =>
  (await http.post<Device>("/devices")).data;

export const regenerateShareCode = async () =>
  (await http.post<ShareCode>("/me/share-code/regenerate")).data;

export const getMyShifts = async (from?: string, to?: string) =>
  (await http.get<Shift[]>("/me/shifts", { params: dateRange(from, to) })).data;

export const saveMyShifts = async (shifts: ShiftInput[]) =>
  (await http.put<Shift[]>("/me/shifts", { shifts })).data;

export const deleteMyShift = async (id: string) =>
  (await http.delete<DeleteResult>(`/me/shifts/${encodeURIComponent(id)}`)).data;

export const getSubscriptions = async () =>
  (await http.get<Subscription[]>("/subscriptions")).data;

export const subscribeToFriend = async (code: string) =>
  (await http.post<Subscription>("/subscriptions", { code })).data;

export const unsubscribeFromFriend = async (subscriptionId: string) =>
  (await http.delete<DeleteResult>(`/subscriptions/${encodeURIComponent(subscriptionId)}`)).data;

/** Returns every subscribed friend and that friend's shifts in one response. */
export const getFriendSchedules = async (from?: string, to?: string) =>
  (await http.get<FriendSchedule[]>("/friends/shifts", { params: dateRange(from, to) })).data;
