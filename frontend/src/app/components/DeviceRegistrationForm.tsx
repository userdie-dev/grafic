import { Button, Form, Typography } from "@heroui/react";
import { Plus, Smartphone } from "lucide-react";
import type { ComponentProps } from "react";
import InstallButton from "@/shared/components/InstallButton/InstallButton";

type DeviceRegistrationFormProps = {
  isPending: boolean;
  isError: boolean;
  onEnterCode: () => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function DeviceRegistrationForm({
  isPending,
  isError,
  onEnterCode,
  onSubmit,
}: DeviceRegistrationFormProps) {
  return (
    <Form className="flex flex-col gap-3" onSubmit={onSubmit}>
      <div className="mx-auto grid w-full max-w-72 auto-rows-fr gap-3 [&>button]:h-full [&>button]:min-h-12 [&>button]:w-full [&>button]:text-center [&>button]:whitespace-normal">
        <Button
          type="button"
          size="lg"
          onPress={onEnterCode}
          isDisabled={isPending}
        >
          <Smartphone aria-hidden="true" />
          Войти по коду
        </Button>
        <Button
          type="submit"
          size="lg"
          variant="secondary"
          isDisabled={isPending}
        >
          <Plus aria-hidden="true" />
          {isPending ? "Подготовка…" : "Начать с нуля"}
        </Button>
        <InstallButton />
      </div>
      {isError && (
        <Typography type="body-sm" align="center" className="text-danger" role="alert">
          Не удалось начать работу. Попробуйте ещё раз.
        </Typography>
      )}
    </Form>
  );
}
