import { siDiscord, siSteam, siTelegram, siVk, siWhatsapp } from "simple-icons";
import type { SocialLink } from "../store/types";
import type { SocialLinks } from "@/shared/api/api.dto";

export function toSocialLinks(links: SocialLinks): SocialLink[] {
  const bases: Record<SocialLink["platform"], string> = {
    telegram: "https://t.me/", vk: "https://vk.com/", discord: "https://discord.com/users/",
    steam: "https://steamcommunity.com/id/", whatsapp: "https://wa.me/",
  };
  return (Object.keys(bases) as SocialLink["platform"][]).flatMap((platform) => {
    const value = links[platform]?.trim();
    if (!value) return [];
    const url = /^https?:\/\//i.test(value) ? value : bases[platform] + encodeURIComponent(value.replace(/^@/, ""));
    return [{ id: platform, platform, url }];
  });
}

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

