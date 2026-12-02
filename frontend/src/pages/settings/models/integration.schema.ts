import { z } from "zod";

export const linkedAccountSchema = z.object({
  platform: z.enum(["telegram", "vk", "discord", "steam", "whatsapp"]),
  accountId: z.string().min(1),
  displayName: z.string().min(1),
});

export type LinkedAccountSchemaValues = z.output<typeof linkedAccountSchema>;
