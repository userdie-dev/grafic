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

      <ul className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto">
        {presets.map((preset) => (
          <li key={preset.id} className="min-w-0">
            <PresetItem onClick={onPresetClick} preset={preset} />
          </li>
        ))}
      </ul>
    </>
  );
}
