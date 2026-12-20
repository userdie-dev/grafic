import { Drawer } from "@heroui/react";
import { useClipboard } from "@reactuses/core";
import { ChevronRight, Smartphone } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useDeviceLinkCode } from "@/shared/api/queries";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { useMediaQuery } from "@/shared/lib/mediaQuery";
import DeviceLinkForm from "./DeviceLinkForm";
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

  function regenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isPending) generate();
  }

  async function copyCode() {
    if (!formattedCode) return;
    try {
      await copy(formattedCode);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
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
                <DeviceLinkForm
                  formattedCode={formattedCode}
                  expired={expired}
                  isError={isError}
                  isPending={isPending}
                  copyStatus={copyStatus}
                  onCopy={copyCode}
                  onSubmit={regenerate}
                />
              </Drawer.Body>
            </Drawer.Dialog>
          </AdaptiveDrawerContent>
        </Drawer.Backdrop>
      </Drawer>
    </>
  );
}
