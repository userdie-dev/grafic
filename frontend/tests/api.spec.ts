import { beforeEach, expect, it, vi } from "vitest";
import * as api from "@/shared/api/api";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock("@/shared/api/axios", () => ({ http }));
beforeEach(() => {
  for (const method of Object.values(http)) method.mockReset().mockResolvedValue({ data: { ok: true } });
});
it("registers devices and regenerates share codes", async () => {
  expect(await api.registerDevice()).toEqual({ ok: true });
  expect(http.post).toHaveBeenLastCalledWith("/devices");
  await api.regenerateShareCode();
  expect(http.post).toHaveBeenLastCalledWith("/me/share-code/regenerate");
});
it("fetches schedules with complete date ranges only", async () => {
  await api.getMyShifts("2026-03-01", "2026-03-31");
  expect(http.get).toHaveBeenLastCalledWith("/me/shifts", { params: { from: "2026-03-01", to: "2026-03-31" } });
  await api.getMyShifts("2026-03-01");
  expect(http.get).toHaveBeenLastCalledWith("/me/shifts", { params: undefined });
  await api.getFriendSchedules("2026-03-01", "2026-03-31");
  expect(http.get).toHaveBeenLastCalledWith("/friends/shifts", { params: { from: "2026-03-01", to: "2026-03-31" } });
});
it("saves shift payloads and safely encodes deletion identifiers", async () => {
  const shifts = [{ date: "2026-03-10", start: "22:00", end: "06:00", note: "Ночная" }];
  expect(await api.saveMyShifts(shifts)).toEqual({ ok: true });
  expect(http.put).toHaveBeenCalledWith("/me/shifts", { shifts });
  await api.deleteMyShift("a/b?");
  expect(http.delete).toHaveBeenCalledWith("/me/shifts/a%2Fb%3F");
});
it("lists, adds and removes subscriptions", async () => {
  await api.getSubscriptions();
  expect(http.get).toHaveBeenCalledWith("/subscriptions");
  await api.subscribeToFriend("ABC123");
  expect(http.post).toHaveBeenCalledWith("/subscriptions", { code: "ABC123" });
  await api.unsubscribeFromFriend("a/b");
  expect(http.delete).toHaveBeenCalledWith("/subscriptions/a%2Fb");
});
it("propagates server failures to the caller", async () => {
  http.put.mockRejectedValue(new Error("offline"));
  await expect(api.saveMyShifts([])).rejects.toThrow("offline");
});
