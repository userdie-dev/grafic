import { Button, Form, InputOTP, Modal } from "@heroui/react";
import type { ComponentProps } from "react";
import { Controller, type Control } from "react-hook-form";

type FriendCodeFormProps = {
  control: Control<{ code?: string }, unknown, { code: string }>;
  checking: boolean;
  error?: string;
  isError: boolean;
  onCodeChange: (value: string) => void;
  onClose: () => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function FriendCodeForm({
  control,
  checking,
  error,
  isError,
  onCodeChange,
  onClose,
  onSubmit,
}: FriendCodeFormProps) {
  return (
    <Form validationBehavior="aria" onSubmit={onSubmit}>
      <Modal.Body className="pt-4 pb-2">
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <div className="flex flex-col gap-4 pt-2">
              <InputOTP
                aria-label="Код друга"
                inputMode="text"
                maxLength={6}
                value={field.value}
                onChange={(value) => {
                  const code = value.toUpperCase();
                  field.onChange(code);
                  onCodeChange(code);
                }}
                onBlur={field.onBlur}
                variant="secondary"
                isDisabled={checking}
                isInvalid={Boolean(error) || isError}
              >
                <InputOTP.Group className="mx-auto w-full max-w-96 justify-center">
                  {Array.from({ length: 6 }, (_, index) => (
                    <InputOTP.Slot key={index} index={index} className="!aspect-square !h-auto !w-full" />
                  ))}
                </InputOTP.Group>
              </InputOTP>
              {error && (
                <p role="alert">
                  {error}
                </p>
              )}
            </div>
          )}
        />
      </Modal.Body>
      <Modal.Footer className="pt-2">
        <Button
          type="button"
          variant="secondary"
          isDisabled={checking}
          onPress={onClose}
        >
          Отмена
        </Button>
        {checking && <span role="status">Проверка...</span>}
        {(error || isError) && (
          <Button type="submit" isDisabled={checking}>
            Повторить
          </Button>
        )}
      </Modal.Footer>
    </Form>
  );
}
