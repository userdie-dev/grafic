import { Drawer } from "@heroui/react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { useEffect, type Dispatch } from "react";
import type { Group } from "../store/types";
import { useGroupsActions } from "../store/groups.hooks";
import { useGetFriends } from "@/pages/schedule/store/friends.hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { groupFormSchema } from "../models/group.schema";
import GroupForm from "./GroupForm";

const groupFormDefaults = groupFormSchema.parse({});

type GroupFormValues = z.output<typeof groupFormSchema>;

type GroupDrawerProps = {
  isOpen: boolean;
  onOpenChange: Dispatch<React.SetStateAction<boolean>>;
  id: Group["id"] | null;
};

export function GroupDrawer({ isOpen, onOpenChange, id }: GroupDrawerProps) {
  const friends = useGetFriends();
  const form = useForm<z.input<typeof groupFormSchema>, unknown, GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: groupFormDefaults,
  });
  const { handleSubmit, reset } = form;

  const { addGroup, getGroupById, editGroup, deleteGroup } = useGroupsActions();

  useEffect(() => {
    if (isOpen) {
      const group = id ? getGroupById(id) : null;
      reset({
        title: group?.title ?? groupFormDefaults.title,
        color: group?.color ?? groupFormDefaults.color,
        users: group?.users ?? groupFormDefaults.users,
      });
    }
  }, [id, isOpen, getGroupById, reset]);

  function onSubmit(values: GroupFormValues) {
    if (id) {
      editGroup({ ...getGroupById(id), ...values });
    } else {
      addGroup(values);
    }

    handleChange();
  }

  function handleChange() {
    reset();
    onOpenChange(false);
  }

  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Backdrop>
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{id ? "Изменить группу" : "Создать группу"}</Drawer.Heading>
            </Drawer.Header>

            <GroupForm
              form={form}
              friends={friends}
              onSubmit={handleSubmit(onSubmit)}
              onDelete={id ? () => {
                deleteGroup(id);
                handleChange();
              } : undefined}
            />
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
