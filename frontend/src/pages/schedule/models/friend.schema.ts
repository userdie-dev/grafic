import { z } from "zod";
import { colors } from "../../groups/models/group.schema";

export const friendFormSchema = z.object({
  name: z.string().trim().min(1, "Введите имя").default("Новый друг"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Выберите цвет").default(colors[0]),
});

export const friendFormDefaults = friendFormSchema.parse({});

export type FriendFormValues = z.output<typeof friendFormSchema>;
