import { Drawer } from "@heroui/react";
import { format, parseISO } from "date-fns";
import { useState } from "react";
import ShiftForm from "./ShiftForm";

export default function ShiftModal({ date, onClose }: { date: string; onClose: () => void }) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open && !isSaving) onClose(); }}>
      <Drawer.Backdrop>
        <Drawer.Content placement="bottom">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>Добавить смену — {format(parseISO(date), "dd.MM.yyyy")}</Drawer.Heading>
            </Drawer.Header>
            <ShiftForm date={date} onClose={onClose} onSavingChange={setIsSaving} />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
