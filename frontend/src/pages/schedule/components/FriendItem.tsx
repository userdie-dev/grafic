import { ColorSwatch, Typography } from "@heroui/react";
import { format, parseISO } from "date-fns";
import type { Shift } from "@/shared/api/api.dto";
import { platformColors, platformLabels, SocialIcon } from "../models/social-platform";
import type { Friend } from "../store/types";

type FriendItemProps = {
  friend: Friend;
  onSelect: () => void;
  shifts?: Shift[];
  isLoading: boolean;
  isError: boolean;
};

export default function FriendItem({
  friend,
  onSelect,
  shifts,
  isLoading,
  isError,
}: FriendItemProps) {
  const nextShift = shifts?.reduce<Shift | undefined>(
    (next, shift) =>
      !next || `${shift.date} ${shift.start}` < `${next.date} ${next.start}`
        ? shift
        : next,
    undefined,
  );
  const schedule = isLoading
    ? "Загрузка графика..."
    : isError
      ? "График недоступен"
      : nextShift
        ? `${format(parseISO(nextShift.date), "dd.MM")} · ${nextShift.start}–${nextShift.end}`
        : "Нет смен на ближайшие 30 дней";

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <ColorSwatch color={friend.color} />

        <div className="min-w-0 flex-1">
          <Typography className="truncate">{friend.name}</Typography>

          <Typography type="body-sm" className="text-secondary">
            {schedule}
          </Typography>
        </div>

        {friend.socialLinks && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2">
            {friend.socialLinks.map((link) => (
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
