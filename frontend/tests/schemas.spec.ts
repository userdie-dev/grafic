import { describe, expect, it } from "vitest";
import { groupFormDefaults, groupSchema } from "@/pages/groups/models/group.schema";
import { presetFormDefaults, presetFormSchema } from "@/pages/presets/models/preset.schema";
import { friendFormDefaults, friendFormSchema } from "@/pages/schedule/models/friend.schema";
import { shiftFormDefaults, shiftFormSchema } from "@/pages/schedule/models/shift.schema";

describe("React form validation", () => {
  it("provides valid initial shift, friend and group values", () => {
    expect(shiftFormSchema.parse(shiftFormDefaults)).toEqual({ mode: "single", presetId: "once", start: "09:00", end: "18:00", includeDaysOff: false, note: "" });
    expect(friendFormSchema.parse({})).toEqual(friendFormDefaults);
    expect(groupSchema.pick({ title: true, color: true }).parse({})).toEqual(groupFormDefaults);
  });
  it.each(["start", "end"] as const)("requires shift %s", (field) => {
    expect(shiftFormSchema.safeParse({ ...shiftFormDefaults, [field]: "" }).success).toBe(false);
  });
  it("accepts overnight shifts and limits notes to 200 characters", () => {
    expect(shiftFormSchema.safeParse({ ...shiftFormDefaults, start: "22:00", end: "06:00", note: "a".repeat(200) }).success).toBe(true);
    expect(shiftFormSchema.safeParse({ ...shiftFormDefaults, note: "a".repeat(201) }).success).toBe(false);
  });
  it("requires a preset name even though its initial value is empty", () => {
    expect(presetFormDefaults.label).toBe("");
    expect(presetFormSchema.safeParse(presetFormDefaults).success).toBe(false);
    expect(presetFormSchema.parse({ ...presetFormDefaults, label: "  Ночной  " }).label).toBe("Ночной");
  });
  it("requires weekdays only for a weekday schedule", () => {
    const values = { ...presetFormDefaults, label: "График", weekdays: [] };
    expect(presetFormSchema.safeParse({ ...values, ruleType: "weekdays" }).success).toBe(false);
    expect(presetFormSchema.safeParse({ ...values, ruleType: "once" }).success).toBe(true);
  });
  it.each([0, 31, 1.5])("rejects invalid cycle length %s", (cycleWork) => {
    expect(presetFormSchema.safeParse({ ...presetFormDefaults, label: "График", cycleWork }).success).toBe(false);
  });
  it("coerces cycle inputs and trims names", () => {
    expect(presetFormSchema.parse({ ...presetFormDefaults, label: "График", cycleWork: "3" }).cycleWork).toBe(3);
    expect(friendFormSchema.parse({ name: "  Анна  " }).name).toBe("Анна");
    expect(friendFormSchema.safeParse({ name: " " }).success).toBe(false);
    expect(friendFormSchema.safeParse({ color: "red" }).success).toBe(false);
    expect(groupSchema.shape.title.safeParse(" ").success).toBe(false);
    expect(groupSchema.shape.color.safeParse("#ffffff").success).toBe(false);
  });
});
