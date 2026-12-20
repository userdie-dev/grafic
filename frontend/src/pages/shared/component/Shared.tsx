import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Button, Tooltip, Typography } from "@heroui/react";
import { Copy, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useClipboard } from "@reactuses/core";
import { useDeviceActions, useGetDevice } from "@/app/store/device.hooks";
import { useRegenerateShareCode, useShareCode } from "@/shared/api/queries";

export default function Shared() {
  const device = useGetDevice();
  const { setDevice } = useDeviceActions();
  const regenerate = useRegenerateShareCode();
  const { data } = useShareCode();
  const shareCode = data?.shareCode ?? device?.shareCode;
  const [, copy] = useClipboard();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const copyTooltipTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(copyTooltipTimeout.current), []);

  return (
    <BasicSurface>
      <div className="flex flex-col gap-4">
        <Typography weight="semibold">Поделиться графиком</Typography>

        <div className="relative flex h-20 items-center justify-center rounded-xl bg-surface-secondary px-15">
          <Typography className="text-center text-2xl font-semibold tracking-widest">
            {shareCode}
          </Typography>
          <Tooltip isOpen={copyStatus === "copied"}>
            <Button
              variant="secondary"
              isIconOnly
              className="absolute right-2 min-h-11 min-w-11"
              aria-label={`Скопировать код графика ${shareCode ?? ""}`}
              isDisabled={!shareCode}
              onPress={async () => {
                if (!shareCode) return;
                try {
                  await copy(shareCode);
                  clearTimeout(copyTooltipTimeout.current);
                  setCopyStatus("copied");
                  copyTooltipTimeout.current = setTimeout(() => {
                    setCopyStatus((status) => status === "copied" ? "idle" : status);
                  }, 2000);
                } catch {
                  setCopyStatus("error");
                }
              }}
            >
              <Copy aria-hidden="true" />
            </Button>
            <Tooltip.Content placement="top" showArrow>
              <Tooltip.Arrow />
              Код скопирован
            </Tooltip.Content>
          </Tooltip>
        </div>
        <Typography type="body-sm" role="status" className={copyStatus === "error" ? "text-center text-secondary" : "sr-only"}>
          {copyStatus === "copied" && "Код скопирован"}
          {copyStatus === "error" && "Не удалось скопировать код"}
        </Typography>

        <Button className="w-full" variant="secondary" isDisabled={!device || regenerate.isPending} onPress={() => {
          if (!device) return;
          regenerate.mutate(undefined, {
            onSuccess: ({ shareCode }) => {
              setDevice({ ...device, shareCode });
              clearTimeout(copyTooltipTimeout.current);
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
