import { Button, Form, Input, Label, Spinner, TextField, Typography } from "@heroui/react";
import { Clock, Copy, RefreshCw, Smartphone } from "lucide-react";
import type { ComponentProps } from "react";
import { BasicSurface } from "@/shared/components/Surface/Surface";

type DeviceLinkFormProps = {
  formattedCode?: string;
  expired: boolean;
  isError: boolean;
  isPending: boolean;
  copyStatus: "idle" | "copied" | "error";
  onCopy: () => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function DeviceLinkForm({
  formattedCode,
  expired,
  isError,
  isPending,
  copyStatus,
  onCopy,
  onSubmit,
}: DeviceLinkFormProps) {
  return (
    <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-soft-foreground">
          <Smartphone aria-hidden="true" size={20} />
        </div>
        <Typography type="body-sm" color="muted">
          На новом устройстве выберите «Войти по коду» и введите этот код.
        </Typography>
      </div>
      {(isPending || isError || expired) && (
        <BasicSurface className="border border-border">
          {isPending && (
            <Typography type="body-sm" role="status" className="flex items-center gap-3">
              <Spinner aria-hidden="true" size="sm" />
              Получаем код…
            </Typography>
          )}
          {isError && (
            <Typography type="body-sm" role="alert" className="text-danger">
              Не удалось получить код. Попробуйте ещё раз.
            </Typography>
          )}
          {expired && <Typography type="body-sm" role="status">Срок действия кода истёк.</Typography>}
        </BasicSurface>
      )}
      {formattedCode && !expired && (
        <BasicSurface className="flex flex-col gap-4 border border-border">
          <TextField isReadOnly value={formattedCode} className="flex flex-col gap-2">
            <Label className="font-semibold">Код подключения</Label>
            <Input className="min-h-13 w-full bg-surface-secondary text-center font-mono text-[clamp(0.875rem,4vw,1.125rem)] font-bold tracking-wide select-all" />
          </TextField>
          <Button type="button" className="min-h-11 w-full" onPress={onCopy}>
            <Copy aria-hidden="true" />
            Скопировать код
          </Button>
          {copyStatus !== "idle" && (
            <Typography type="body-sm" role="status" className={copyStatus === "error" ? "text-danger" : "text-success"}>
              {copyStatus === "copied" ? "Код скопирован" : "Не удалось скопировать код"}
            </Typography>
          )}
          <div className="flex items-start gap-2 border-t border-separator pt-3">
            <Clock aria-hidden="true" size={16} className="mt-1 shrink-0 text-muted" />
            <Typography type="body-sm" color="muted">
              Код действует 10 минут и только один раз. Используйте его только на своём устройстве.
            </Typography>
          </div>
        </BasicSurface>
      )}
      {!isPending && (
        <Button type="submit" variant={isError || expired ? "primary" : "ghost"} className="min-h-11">
          <RefreshCw aria-hidden="true" />
          {isError ? "Повторить" : "Получить новый код"}
        </Button>
      )}
    </Form>
  );
}
