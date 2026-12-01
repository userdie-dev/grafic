import { z } from "zod";

export const friendFormSchema = z.object({
  name: z.string().trim().min(1, "Введите имя"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Выберите цвет"),
});

export type FriendFormValues = z.output<typeof friendFormSchema>;
