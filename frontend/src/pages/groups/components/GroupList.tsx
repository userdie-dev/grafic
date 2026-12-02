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

      <ul className="min-h-0 flex-1 flex flex-col">
        <ScrollShadow className="flex flex-col gap-4">
          {groups.length > 0 &&
            groups.map((group) => (
              <li key={group.id} className="shrink-0">
                <GroupItem onClick={onGroupClick} group={group} />
              </li>
            ))}
        </ScrollShadow>
      </ul>
    </>
  );
}
