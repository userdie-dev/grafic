import { siDiscord, siSteam, siTelegram, siVk, siWhatsapp } from "simple-icons";
import type { SocialLink } from "../store/types";

export const platformLabels: Record<SocialLink["platform"], string> = {
  telegram: "Telegram",
  vk: "ВКонтакте",
  discord: "Discord",
  steam: "Steam",
  whatsapp: "WhatsApp",
};

export const platformColors: Record<SocialLink["platform"], string> = {
  telegram: "bg-[#229ED9] text-white",
  vk: "bg-[#0077FF] text-white",
  discord: "bg-[#5865F2] text-white",
  steam: "bg-[#171D25] text-white",
  whatsapp: "bg-[#25D366] text-white",
};

const platformIcons: Record<SocialLink["platform"], string> = {
  discord: siDiscord.path,
  steam: siSteam.path,
  telegram: siTelegram.path,
  vk: siVk.path,
  whatsapp: siWhatsapp.path,
};

export function SocialIcon({
  platform,
  size = 18,
}: {
  platform: SocialLink["platform"];
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d={platformIcons[platform]} />
    </svg>
  );
}

