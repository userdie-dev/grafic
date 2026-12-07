import { useEffect, useState } from "react";
import { hasNativeDeviceStorage, restoreNativeDevice } from "@/app/adapters/device.adapter";
import { useDeviceActions, useGetDevice } from "@/app/store/device.hooks";

export function useInitializeDevice() {
  const device = useGetDevice();
  const { setDevice } = useDeviceActions();
  const [restoring, setRestoring] = useState(() => device === null && hasNativeDeviceStorage());

  useEffect(() => {
    if (!restoring || device) return;
    let active = true;
    void restoreNativeDevice()
      .then((stored) => {
        if (active && stored) setDevice(stored);
      })
      // Older native shells do not expose the read-only restore method.
      .catch(() => {})
      .finally(() => {
        if (active) setRestoring(false);
      });
    return () => { active = false; };
  }, [device, restoring, setDevice]);

  return { device, restoring };
}
