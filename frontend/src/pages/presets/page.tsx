import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Button, Typography } from "@heroui/react";
import { PresetDrawer } from "./components/PresetDrawer";
import { useState } from "react";
import PresetList from "./components/PresetList";
import { Plus } from "lucide-react";

export default function Page() {
  const [drawer, setDrawer] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  return (
    <main className="h-full flex flex-col gap-4 overflow-hidden">
      <BasicSurface>
        <div className="flex items-center justify-between gap-3">
          <Typography type="h3">Пресеты смен</Typography>

          <Button
            className="w-30 shrink-0"
            onPress={() => setDrawer((v) => ({ ...v, open: true }))}
          >
            <Plus />
            Создать
          </Button>
        </div>
      </BasicSurface>

      <PresetList onPresetClick={setDrawer} />

      <PresetDrawer
        id={drawer.id}
        isOpen={drawer.open}
        onOpenChange={(e) => setDrawer(() => ({ id: null, open: false }))}
      />
    </main>
  );
}
