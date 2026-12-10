import { Button, Drawer, Form, Input, Label, Spinner, TextField, Typography } from "@heroui/react";
import { useClipboard } from "@reactuses/core";
import { ChevronRight, Clock, Copy, RefreshCw, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useDeviceLinkCode } from "@/shared/api/queries";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const title = "Добавить ID на другое устройство";

export default function DeviceSettings() {
  const { isMobile } = useMediaQuery();
  const [open, setOpen] = useState(false);
  const [expired, setExpired] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const [, copy] = useClipboard();
  const { data, isError, isPending, mutate, reset } = useDeviceLinkCode();
  const formattedCode = data?.code.match(/.{4}/g)?.join("-");

  useEffect(() => {
    if (!data) return;
    const timer = window.setTimeout(() => setExpired(true), Date.parse(data.expiresAt) - Date.now());
    return () => window.clearTimeout(timer);
  }, [data]);

  function generate() {
    setExpired(false);
    setCopyStatus("idle");
    mutate();
  }

  return (
    <>
      <SettingsSection title="Устройства">
        <SettingsRow
          icon={Smartphone}
          tint="bg-sky-200 text-sky-800 app-light:bg-accent-soft app-light:text-accent-soft-foreground"
          title={title}
          onClick={() => {
            setOpen(true);
            generate();
          }}
        >
          <ChevronRight aria-hidden="true" className="size-5 text-muted" />
        </SettingsRow>
      </SettingsSection>

      <Drawer isOpen={open} onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}>
        <Drawer.Backdrop>
          <AdaptiveDrawerContent>
            <Drawer.Dialog className="panel-drawer">
              {isMobile && <Drawer.Handle className="pt-3 pb-0" />}
              <Drawer.Header className="panel-drawer-header">
                <Drawer.Heading className="panel-drawer-title">{title}</Drawer.Heading>
                <Drawer.CloseTrigger aria-label="Закрыть" className="panel-drawer-close" />
              </Drawer.Header>
              <Drawer.Body className="panel-drawer-body">
                <Form
                  className="flex flex-col gap-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!isPending) generate();
                  }}
                >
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
                      <Button type="button" className="min-h-11 w-full" onPress={async () => {
                        try {
                          await copy(formattedCode);
                          setCopyStatus("copied");
                        } catch {
                          setCopyStatus("error");
                        }
                      }}>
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
              </Drawer.Body>
            </Drawer.Dialog>
          </AdaptiveDrawerContent>
        </Drawer.Backdrop>
      </Drawer>
    </>
  );
}
