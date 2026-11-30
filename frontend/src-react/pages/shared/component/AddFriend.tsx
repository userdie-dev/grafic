import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Button, Input, Typography } from "@heroui/react";
import { UserPlus } from "lucide-react";

export default function AddFriend() {
  return (
    <BasicSurface>
      <div className="flex flex-col gap-4">
        <Typography>Добавить друга</Typography>

        <Input variant="secondary" className="w-full" placeholder="Код" />

        <Input variant="secondary" className="w-full" placeholder="Имя" />

        <Button className="w-full">
          <UserPlus />
          Добавить
        </Button>
      </div>
    </BasicSurface>
  );
}
