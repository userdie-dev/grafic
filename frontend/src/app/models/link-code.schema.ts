import { z } from "zod";

export const linkCodeSchema = z.object({
  code: z.string().transform((value) => value.replace(/[\s-]/g, "").toUpperCase())
    .pipe(z.string().regex(/^[A-F0-9]{16}$/, "Введите код из 16 символов.")),
});

const linkCodeDefaultsSchema = z.object({ code: z.string().default("") });

export const linkCodeDefaults = linkCodeDefaultsSchema.parse({});

export type LinkCodeFormValues = z.input<typeof linkCodeSchema>;
