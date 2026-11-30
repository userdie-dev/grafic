import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Button, Input, Typography } from "@heroui/react";
import { RefreshCw } from "lucide-react";

export default function Shared() {
  return (
    <BasicSurface>
      <div className="flex flex-col gap-4">
        <Typography>Поделиться графиком</Typography>

        <Input variant="secondary" className="w-full" placeholder="Код" />

        <Button className="w-full" variant="secondary">
          <RefreshCw />
          Новый код
        </Button>
      </div>
    </BasicSurface>
  );
}
