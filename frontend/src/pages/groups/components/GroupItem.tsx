import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Group } from "../store/types";
import { Button, ColorSwatch, Typography } from "@heroui/react";
import { Pencil, UsersRound } from "lucide-react";

type GroupItemProps = {
  group: Group;
  onClick: ({ open, id }: { open: boolean; id: string }) => void;
};

export default function GroupItem({ group, onClick }: GroupItemProps) {
  const { isMobile } = useMediaQuery();
  return (
    <BasicSurface className={`h-full ${isMobile ? "" : "border border-border"}`}>
      <div className="flex h-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <ColorSwatch className="shrink-0" shape="square" color={group.color} />

            <Typography className="wrap-anywhere" weight="semibold">{group.title}</Typography>
          </div>

          <div className="flex items-center gap-2">
            <UsersRound size={20} className="shrink-0" />
            <Typography type="body-sm">
              Участников: {group.users.length.toLocaleString()}
            </Typography>
          </div>
        </div>

        <Button
          variant="secondary"
          className="shrink-0"
          onPress={() => onClick({ open: true, id: group.id })}
        >
          <Pencil />
          Изменить
        </Button>
      </div>
    </BasicSurface>
  );
}
