import { Modal } from "@heroui/react";
import type { Friend } from "../store/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { friendFormDefaults, friendFormSchema, type FriendFormValues } from "../models/friend.schema";
import FriendForm from "./FriendForm";

type FriendModalProps = { friend?: Friend; onClose: () => void; onSave: (values: FriendFormValues) => void; onDelete?: () => void; isDeleting?: boolean };

export default function FriendModal({ friend, onClose, onSave, onDelete, isDeleting }: FriendModalProps) {
  const form = useForm<z.input<typeof friendFormSchema>, unknown, FriendFormValues>({
    resolver: zodResolver(friendFormSchema),
    defaultValues: {
      name: friend?.name ?? friendFormDefaults.name,
      color: friend?.color ?? friendFormDefaults.color,
    },
  });

  return (
    <Modal isOpen onOpenChange={(open) => { if (!open && !isDeleting) onClose(); }}>
      <Modal.Backdrop>
        <Modal.Container placement="center">
          <Modal.Dialog>
            <Modal.Header><Modal.Heading>{friend ? "Изменить друга" : "Добавить друга"}</Modal.Heading></Modal.Header>
            <FriendForm
              form={form}
              friend={friend}
              onClose={onClose}
              onSubmit={form.handleSubmit(onSave)}
              onDelete={onDelete}
              isDeleting={isDeleting}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
