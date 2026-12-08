import { Capacitor } from "@capacitor/core";
import { Button, Modal, toast, Typography } from "@heroui/react";
import { Download } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

type InstallAction = InstallPromptEvent | "ios" | null;
const listeners = new Set<() => void>();
let installAction: InstallAction = null;

function setInstallAction(action: InstallAction) {
  installAction = action;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// Keep the event even when the install button isn't mounted (for example, on the calendar).
if (import.meta.env.PROD && window.isSecureContext && !Capacitor.isNativePlatform()) {
  const standalone = window.matchMedia("(display-mode: standalone)");
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone;

  if (!standalone.matches && !iosStandalone) {
    if (ios) setInstallAction("ios");

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      if (!standalone.matches) setInstallAction(event as InstallPromptEvent);
    });
    window.addEventListener("appinstalled", () => setInstallAction(null));
    standalone.addEventListener("change", () => {
      if (standalone.matches) setInstallAction(null);
    });
  }
}

export default function InstallButton({ className }: { className?: string }) {
  const action = useSyncExternalStore(subscribe, () => installAction);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  if (!action) return null;

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        className={className}
        onPress={() => {
          if (action === "ios") {
            setInstructionsOpen(true);
            return;
          }

          setInstallAction(null);
          void action.prompt().catch(() => {
            toast.danger("Не удалось открыть окно установки. Попробуйте установить приложение из меню браузера.");
          });
        }}
      >
        <Download aria-hidden="true" />
        Установить
      </Button>
      {action === "ios" && (
        <Modal isOpen={instructionsOpen} onOpenChange={setInstructionsOpen}>
          <Modal.Backdrop>
            <Modal.Container placement="center">
              <Modal.Dialog>
                <Modal.Header>
                  <Modal.Heading>Установка приложения</Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  <Typography>
                    Откройте меню «Поделиться», выберите «На экран Домой» и нажмите «Добавить».
                  </Typography>
                </Modal.Body>
                <Modal.Footer>
                  <Button type="button" onPress={() => setInstructionsOpen(false)}>Понятно</Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal>
      )}
    </>
  );
}
