import { Button, FieldError, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { ArrowLeft } from "lucide-react";
import { Controller, type Control } from "react-hook-form";
import type { LinkCodeFormValues } from "@/app/models/link-code.schema";

type LinkCodeFormProps = {
  control: Control<LinkCodeFormValues>;
  isPending: boolean;
  isError: boolean;
  invalidLinkCode: boolean;
  linkStatus?: number;
  onCodeChange: (value: string) => void;
  onBack: () => void;
};

export default function LinkCodeForm({
  control,
  isPending,
  isError,
  invalidLinkCode,
  linkStatus,
  onCodeChange,
  onBack,
}: LinkCodeFormProps) {
  return (
    <Form
      className="mx-auto flex w-full max-w-72 flex-col gap-3 text-center"
      validationBehavior="aria"
      onSubmit={(event) => event.preventDefault()}
    >
      <Controller
        name="code"
        control={control}
        render={({ field: { ref, ...field }, fieldState }) => {
          const message = fieldState.error?.message ??
            (invalidLinkCode ? "Код неверный, просрочен или уже использован." : undefined);

          return (
            <TextField
              {...field}
              className="flex flex-col gap-1.5"
              isInvalid={Boolean(message)}
              isReadOnly={isPending}
              onChange={onCodeChange}
            >
              <Label>Код подключения</Label>
              <Input
                ref={ref}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="w-full text-center font-mono uppercase"
                placeholder="XXXX-XXXX-XXXX-XXXX"
              />
              {message && <FieldError>{message}</FieldError>}
            </TextField>
          );
        }}
      />
      {isError && !invalidLinkCode && (
        <Typography type="body-sm" align="center" className="text-danger" role="alert">
          {linkStatus === 429
            ? "Слишком много попыток. Попробуйте через минуту."
            : "Не удалось подключить устройство. Попробуйте ещё раз."}
        </Typography>
      )}
      {isPending && (
        <Typography type="body-sm" align="center" role="status">
          Подключение…
        </Typography>
      )}
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        isDisabled={isPending}
        onPress={onBack}
      >
        <ArrowLeft aria-hidden="true" />
        Назад
      </Button>
    </Form>
  );
}
