import { Modal } from "@heroui/react";
import type { FriendFormValues } from "../models/friend.schema";
import type { Friend } from "../store/types";
import FriendForm from "./FriendForm";

type FriendModalProps = { friend?: Friend; onClose: () => void; onSave: (values: FriendFormValues) => void; onDelete?: () => void; isDeleting?: boolean };

export default function FriendModal({ friend, onClose, onSave, onDelete, isDeleting }: FriendModalProps) {
  return (
    <Modal isOpen onOpenChange={(open) => { if (!open && !isDeleting) onClose(); }}>
      <Modal.Backdrop>
        <Modal.Container placement="center">
          <Modal.Dialog>
            <Modal.Header><Modal.Heading>{friend ? "Изменить друга" : "Добавить друга"}</Modal.Heading></Modal.Header>
            <FriendForm friend={friend} onClose={onClose} onSave={onSave} onDelete={onDelete} isDeleting={isDeleting} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
