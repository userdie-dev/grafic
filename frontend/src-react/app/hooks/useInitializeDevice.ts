import { useEffect, useRef } from "react";
import { registerDeviceForPlatform } from "@/app/adapters/device.adapter";
import { useDeviceActions, useGetDevice } from "@/app/store/device.hooks";

export function useInitializeDevice() {
  const device = useGetDevice();
  const { setDevice } = useDeviceActions();
  const registrationStarted = useRef(false);

  useEffect(() => {
    if (device || registrationStarted.current) return;
    registrationStarted.current = true;
    void registerDeviceForPlatform(device).then(setDevice).catch(() => {
      registrationStarted.current = false;
    });
  }, [device, setDevice]);

  return device === null;
}
