import { Drawer } from "@heroui/react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { Dispatch } from "react";
import { Group } from "../store/types";
import GroupForm from "./GroupForm";

type GroupDrawerProps = {
  isOpen: boolean;
  onOpenChange: Dispatch<React.SetStateAction<boolean>>;
  id: Group["id"] | null;
};

export function GroupDrawer({ isOpen, onOpenChange, id }: GroupDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Backdrop>
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{id ? "Изменить группу" : "Создать группу"}</Drawer.Heading>
            </Drawer.Header>

            <GroupForm id={id} isOpen={isOpen} onOpenChange={onOpenChange} />
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
