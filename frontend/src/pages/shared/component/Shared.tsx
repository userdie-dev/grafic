import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Button, Typography } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { useClipboard } from "@reactuses/core";
import { useDeviceActions, useGetDevice } from "@/app/store/device.hooks";
import { useRegenerateShareCode } from "@/shared/api/queries";

export default function Shared() {
  const { isMobile } = useMediaQuery();
  const device = useGetDevice();
  const { setDevice } = useDeviceActions();
  const regenerate = useRegenerateShareCode();
  const [, copy] = useClipboard();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  return (
    <BasicSurface className={`${isMobile ? "" : "border border-border p-5"}`}>
      <div className="flex flex-col gap-4">
        <Typography weight="semibold">Поделиться графиком</Typography>

        <Button
          variant="secondary"
          className="h-20 w-full text-center text-2xl font-semibold tracking-widest"
          aria-label={`Скопировать код графика ${device?.shareCode ?? ""}`}
          isDisabled={!device?.shareCode}
          onPress={async () => {
            try {
              await copy(device!.shareCode);
              setCopyStatus("copied");
            } catch {
              setCopyStatus("error");
            }
          }}
        >
          {device?.shareCode}
        </Button>
        <p className="text-center text-sm text-secondary" aria-live="polite">
          {copyStatus === "copied" ? "Код скопирован" : copyStatus === "error" ? "Не удалось скопировать код" : "Нажмите, чтобы скопировать код"}
        </p>

        <Button className="w-full" variant="secondary" isDisabled={!device || regenerate.isPending} onPress={() => {
          if (!device) return;
          regenerate.mutate(undefined, {
            onSuccess: ({ shareCode }) => {
              setDevice({ ...device, shareCode });
              setCopyStatus("idle");
            },
          });
        }}>
          <RefreshCw />
          {regenerate.isPending ? "Обновление..." : "Новый код"}
        </Button>
        {regenerate.isError && <p role="alert">Не удалось обновить код. Попробуйте ещё раз.</p>}
      </div>
    </BasicSurface>
  );
}
