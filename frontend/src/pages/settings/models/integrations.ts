import { Capacitor, registerPlugin } from "@capacitor/core";
import { linkedAccountSchema } from "./integration.schema";
import type { IntegrationPlatform } from "../store/integrations/types";

const nativeAuth = registerPlugin<{
  availability(): Promise<{ platforms: IntegrationPlatform[] }>;
  link(options: { platform: IntegrationPlatform }): Promise<unknown>;
  cancel(): Promise<void>;
}>("SocialAuth");

export const supportsLocalLinking = () =>
  Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("SocialAuth");

export async function getAvailableIntegrations(): Promise<IntegrationPlatform[]> {
  return supportsLocalLinking() ? (await nativeAuth.availability()).platforms : [];
}

export async function linkIntegration(platform: IntegrationPlatform) {
  if (!supportsLocalLinking()) throw new Error("Привязка доступна в Android-приложении.");
  const account = linkedAccountSchema.parse(await nativeAuth.link({ platform }));
  if (account.platform !== platform) throw new Error("Социальная сеть не совпадает с выбранной.");
  return account;
}

export async function cancelIntegration() {
  if (supportsLocalLinking()) await nativeAuth.cancel();
}
