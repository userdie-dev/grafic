import { useEffect } from "react";
import { initUpdater } from "@/app/services/updater";

export function useInitializeUpdater() {
  useEffect(() => {
    void initUpdater();
  }, []);
}
