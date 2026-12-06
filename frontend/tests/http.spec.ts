import { expect, it } from "vitest";
import { AxiosError } from "axios";
import { useDeviceStore } from "@/app/store/device.store";
import { http } from "@/shared/api/axios";

it("returns the response body from the HTTP client", async () => {
  const data = { value: "ok" };
  const result = await http.get<typeof data, typeof data>("/test", {
    adapter: async (config) => ({ data, status: 200, statusText: "OK", headers: {}, config }),
  });
  expect(result).toEqual(data);
});

it("clears rejected credentials only for the local development API", async () => {
  const device = { userId: "me", token: "old-token", shareCode: "ABC123" };
  useDeviceStore.getState().actions.setDevice(device);
  const getUnauthorized = (baseURL: string) => http.get("/me/shifts", {
    baseURL,
    adapter: async (config) => {
      throw new AxiosError("Unauthorized", undefined, config, undefined, {
        data: null, status: 401, statusText: "Unauthorized", headers: {}, config,
      });
    },
  });

  await expect(getUnauthorized("https://example.com")).rejects.toThrow("Unauthorized");
  expect(useDeviceStore.getState().device).toEqual(device);
  await expect(getUnauthorized("http://localhost:3000")).rejects.toThrow("Unauthorized");
  expect(useDeviceStore.getState().device).toBeNull();
});
