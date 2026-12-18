import { z } from "zod";

const shiftFormDefaultsSchema = z.object({
  mode: z.enum(["single", "preset"]).default("single"),
  presetId: z.string().default("once"),
  start: z.string().default("09:00"),
  end: z.string().default("18:00"),
  includeDaysOff: z.boolean().default(false),
  note: z.string().max(200).default(""),
});
export const shiftFormDefaults = shiftFormDefaultsSchema.parse({});
export const shiftFormSchema = shiftFormDefaultsSchema.extend({
  start: z.string().min(1, "Укажите время"),
  end: z.string().min(1, "Укажите время"),
});

