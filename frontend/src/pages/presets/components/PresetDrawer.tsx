import { Drawer } from "@heroui/react";
import { Dispatch } from "react";
import { Preset } from "../store/types";
import PresetForm from "./PresetForm";

type PresetDrawerProps = {
  isOpen: boolean;
  onOpenChange: Dispatch<React.SetStateAction<boolean>>;
  id: Preset["id"] | null;
};

export function PresetDrawer({ isOpen, onOpenChange, id }: PresetDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Backdrop>
        <Drawer.Content placement="bottom">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{id ? "Изменить пресет" : "Создать пресет"}</Drawer.Heading>
            </Drawer.Header>

            <PresetForm id={id} isOpen={isOpen} onOpenChange={onOpenChange} />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
