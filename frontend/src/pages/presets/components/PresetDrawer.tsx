import { Drawer } from "@heroui/react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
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
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{id ? "Изменить пресет" : "Создать пресет"}</Drawer.Heading>
            </Drawer.Header>

            <PresetForm id={id} isOpen={isOpen} onOpenChange={onOpenChange} />
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
