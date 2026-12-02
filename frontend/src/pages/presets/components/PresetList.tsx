import { useGetPresets } from "../store/presets.hooks";
import PresetItem from "../components/PresetItem";
import { Typography } from "@heroui/react";

type PresetListProps = {
  onPresetClick: ({ open, id }: { open: boolean; id: string }) => void;
};

export default function PresetList({ onPresetClick }: PresetListProps) {
  const presets = useGetPresets();

  return (
    <>
      {presets.length === 0 && (
        <Typography className="text-secondary text-center">
          Нет пресетов. Создайте первый пресет.
        </Typography>
      )}

      <ul className="min-h-0 flex-1 flex flex-col gap-4 overflow-y-auto">
        {presets.length > 0 &&
          presets.map((preset) => (
            <li key={preset.id} className="shrink-0">
              <PresetItem onClick={onPresetClick} preset={preset} />
            </li>
          ))}
      </ul>
    </>
  );
}
