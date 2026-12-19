import { useGetGroups } from "../store/groups.hooks";
import GroupItem from "../components/GroupItem";
import { ScrollShadow, Typography } from "@heroui/react";

type GroupListProps = {
  onGroupClick: ({ open, id }: { open: boolean; id: string }) => void;
};

export default function GroupList({ onGroupClick }: GroupListProps) {
  const groups = useGetGroups();

  return (
    <>
      {groups.length === 0 && (
        <Typography className="text-secondary text-center">
          Нет групп. Создайте первую группу.
        </Typography>
      )}

      <ScrollShadow className="min-h-0 flex-1">
        <ul className="grid content-start gap-4">
          {groups.map((group) => (
            <li key={group.id} className="min-w-0">
              <GroupItem onClick={onGroupClick} group={group} />
            </li>
          ))}
        </ul>
      </ScrollShadow>
    </>
  );
}
