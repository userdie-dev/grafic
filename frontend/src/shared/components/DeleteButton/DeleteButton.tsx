import { Button } from "@heroui/react";
import { Trash } from "lucide-react";

type DeleteButtonProps = {
  onPress: () => void;
  isPending?: boolean;
};

export function DeleteButton({ onPress, isPending = false }: DeleteButtonProps) {
  return (
    <Button type="button" variant="danger-soft" onPress={onPress} isDisabled={isPending}>
      <Trash />
      {isPending ? "Удаление..." : "Удалить"}
    </Button>
  );
}
