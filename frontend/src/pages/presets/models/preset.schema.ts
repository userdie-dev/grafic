import { z } from "zod";

export const weekdays = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export const presetSchema = z.object({
  id: z.string().uuid(),
  label: z.string().trim().min(1, "Введите название").max(100),
  hint: z.string(),
  rule: z.discriminatedUnion("type", [
    z.object({ type: z.literal("once") }),
    z.object({ type: z.literal("weekly") }),
    z.object({ type: z.literal("cycle"), work: z.number(), off: z.number() }),
    z.object({ type: z.literal("weekdays"), days: z.array(z.number()) }),
  ]),
  day: z.tuple([z.string(), z.string()]),
  night: z.tuple([z.string(), z.string()]),
});

const presetFormDefaultsSchema = z.object({
  label: z.string().default(""),
  hint: presetSchema.shape.hint.default(""),
  ruleType: z.enum(["once", "weekly", "cycle", "weekdays"]).default("once"),
  cycleWork: z.coerce.number().int().min(1).max(30).default(2),
  cycleOff: z.coerce.number().int().min(1).max(30).default(2),
  weekdays: z.array(z.number()).default([1, 2, 3, 4, 5]),
  dayStart: z.string().min(1, "Укажите время").default("09:00"),
  dayEnd: z.string().min(1, "Укажите время").default("18:00"),
});

export const presetFormDefaults = presetFormDefaultsSchema.parse({});

export const presetFormSchema = presetFormDefaultsSchema.extend({
  label: presetSchema.shape.label,
}).refine((values) => values.ruleType !== "weekdays" || values.weekdays.length > 0, {
  path: ["weekdays"],
  message: "Выберите хотя бы один день недели",
});

export type PresetSchemaValues = z.infer<typeof presetSchema>;
