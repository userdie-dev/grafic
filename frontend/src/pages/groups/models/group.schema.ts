import { z } from "zod";

export const colors = [
  "#F43F5E",
  "#D946EF",
  "#8B5CF6",
  "#3B82F6",
  "#06B6D4",
  "#10B981",
  "#84CC16",
] as const;

export const groupSchema = z.object({
  title: z.string().trim().min(1, "Введите название").default("Новая группа"),
  color: z.enum(colors).default(colors[0]),
  id: z.string().uuid(),
  users: z.array(z.string()),
});

export const groupFormDefaults = groupSchema.pick({ title: true, color: true }).parse({});

export const groupFormSchema = groupSchema.pick({ title: true, color: true }).extend({
  users: z.array(z.string()).default([]),
});

export type GroupSchemaValues = z.infer<typeof groupSchema>;
