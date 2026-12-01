import { ColorSwatch } from "@heroui/react";
import { siDiscord, siSteam, siTelegram, siVk, siWhatsapp } from "simple-icons/icons";
import type { Friend, SocialLink } from "../store/types";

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

export function SocialIcon({ platform, size = 18 }: { platform: SocialLink["platform"]; size?: number }) {
  return (
    <svg aria-hidden="true" className="shrink-0" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d={platformIcons[platform]} />
    </svg>
  );
}

const isSafeUrl = (url: string) => {
  try {
    return ["https:", "http:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

type FriendItemProps = {
  friend: Friend;
  onSelect: () => void;
};

export default function FriendItem({ friend, onSelect }: FriendItemProps) {
  return (
    <li>
      <button type="button" onClick={onSelect} className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-primary">
        <ColorSwatch color={friend.color} />

        <span className="min-w-0 flex-1 truncate">{friend.name}</span>
        {friend.socialLinks && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2">
            {friend.socialLinks.filter((link) => isSafeUrl(link.url)).map((link) => (
              <span
                key={link.id}
                className={`flex h-5 w-5 items-center justify-center rounded-full ${platformColors[link.platform]}`}
                role="img"
                aria-label={`${platformLabels[link.platform]}: ${friend.name}`}
                title={platformLabels[link.platform]}
              >
                <SocialIcon platform={link.platform} size={12} />
              </span>
            ))}
          </div>
        )}
      </button>
    </li>
  );
}
