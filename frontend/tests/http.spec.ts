import { expect, it } from "vitest";
import { http } from "@/shared/api/axios";

it("returns the response body from the HTTP client", async () => {
  const data = { value: "ok" };
  const result = await http.get<typeof data, typeof data>("/test", {
    adapter: async (config) => ({ data, status: 200, statusText: "OK", headers: {}, config }),
  });
  expect(result).toEqual(data);
});
