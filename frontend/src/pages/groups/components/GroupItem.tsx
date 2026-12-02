import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Group } from "../store/types";
import { Button, ColorSwatch, Typography } from "@heroui/react";
import { Pencil, UsersRound } from "lucide-react";

type GroupItemProps = {
  group: Group;
  onClick: ({ open, id }: { open: boolean; id: string }) => void;
};

export default function GroupItem({ group, onClick }: GroupItemProps) {
  return (
    <BasicSurface>
      <div className="flex flex-col gap-2 relative">
        <div className="flex gap-4">
          <ColorSwatch shape="square" color={group.color} />

          <Typography>{group.title}</Typography>
        </div>

        <div className="flex gap-2 items-center">
          <UsersRound size={20} />

          <Typography type="body-sm">
            Участников: {group.users.length.toLocaleString()}
          </Typography>
        </div>

        <Button
          variant="secondary"
          className="absolute right-0"
          onPress={() => onClick({ open: true, id: group.id })}
        >
          <Pencil />
          Изменить
        </Button>
      </div>
    </BasicSurface>
  );
}
