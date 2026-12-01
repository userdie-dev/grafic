import { Drawer } from "@heroui/react";
import type { Friend } from "../store/types";
import FriendForm from "./FriendForm";

type FriendDrawerProps = { friend: Friend; onClose: () => void };

export default function FriendDrawer({ friend, onClose }: FriendDrawerProps) {
  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open) onClose(); }}>
      <Drawer.Backdrop>
        <Drawer.Content placement="bottom">
          <Drawer.Dialog>
            <Drawer.Header><Drawer.Heading>Изменить друга</Drawer.Heading></Drawer.Header>
            <FriendForm friend={friend} onClose={onClose} />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
