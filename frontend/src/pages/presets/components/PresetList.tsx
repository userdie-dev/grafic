import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { useGetPresets } from "../store/presets.hooks";
import PresetItem from "../components/PresetItem";
import { Typography } from "@heroui/react";

type PresetListProps = {
  onPresetClick: ({ open, id }: { open: boolean; id: string }) => void;
};

export default function PresetList({ onPresetClick }: PresetListProps) {
  const { isMobile } = useMediaQuery();
  const presets = useGetPresets();

  return (
    <>
      {presets.length === 0 && (
        <Typography className="text-secondary text-center">
          Нет пресетов. Создайте первый пресет.
        </Typography>
      )}

      <ul className={`grid min-h-0 flex-1 content-start gap-4 overflow-y-auto ${isMobile ? "" : "grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))]"}`}>
        {presets.map((preset) => (
          <li key={preset.id} className="min-w-0">
            <PresetItem onClick={onPresetClick} preset={preset} />
          </li>
        ))}
      </ul>
    </>
  );
}
