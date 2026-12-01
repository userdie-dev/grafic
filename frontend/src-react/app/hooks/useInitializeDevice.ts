import { useEffect, useRef } from "react";
import { toast } from "@heroui/react";
import { registerDeviceForPlatform } from "@/app/adapters/device.adapter";
import { useDeviceActions, useGetDevice } from "@/app/store/device.hooks";

export function useInitializeDevice() {
  const device = useGetDevice();
  const { setDevice } = useDeviceActions();
  const registrationStarted = useRef(false);

  useEffect(() => {
    if (device || registrationStarted.current) return;
    registrationStarted.current = true;
    void registerDeviceForPlatform(device).then(setDevice).catch((error: unknown) => {
      registrationStarted.current = false;
      toast.danger(error instanceof Error ? error.message : "Не удалось сгенерировать ID устройства. Попробуйте ещё раз.");
    });
  }, [device, setDevice]);

  return device === null;
}
