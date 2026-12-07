import { Button, Drawer, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { useClipboard } from "@reactuses/core";
import { ChevronRight, Copy, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useDeviceLinkCode } from "@/shared/api/queries";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const title = "Добавить ID на другое устройство";

export default function DeviceSettings() {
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
          tint="bg-sky-200 text-sky-800"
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
            <Drawer.Dialog>
              <Drawer.Header>
                <Drawer.Heading>{title}</Drawer.Heading>
                <Drawer.CloseTrigger aria-label="Закрыть" />
              </Drawer.Header>
              <Drawer.Body className="px-4 pt-2 pb-6">
                <Form
                  className="flex flex-col gap-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!isPending) generate();
                  }}
                >
                  <Typography>
                    На новом устройстве выберите «Войти по коду» и введите этот код.
                  </Typography>
                  {isPending && <Typography role="status">Получаем код…</Typography>}
                  {isError && (
                    <Typography role="alert" className="text-danger">
                      Не удалось получить код. Попробуйте ещё раз.
                    </Typography>
                  )}
                  {expired && <Typography role="status">Срок действия кода истёк.</Typography>}
                  {formattedCode && !expired && (
                    <>
                      <TextField isReadOnly value={formattedCode} className="flex flex-col gap-1.5">
                        <Label>Код подключения</Label>
                        <Input className="w-full select-all text-center font-mono text-lg font-bold" />
                      </TextField>
                      <Typography type="body-sm" className="text-muted">
                        Код действует 10 минут и только один раз. Используйте его только на своём устройстве.
                      </Typography>
                      <Button type="button" variant="secondary" onPress={async () => {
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
                        <Typography type="body-sm" role="status">
                          {copyStatus === "copied" ? "Код скопирован" : "Не удалось скопировать код"}
                        </Typography>
                      )}
                    </>
                  )}
                  {!isPending && (
                    <Button type="submit" variant="ghost">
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
