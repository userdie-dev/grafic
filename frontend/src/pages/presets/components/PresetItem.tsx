import { useMediaQuery } from "@/shared/lib/mediaQuery";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { Preset } from "../store/types";
import { Button, Typography } from "@heroui/react";
import { Clock, Pencil } from "lucide-react";
import { weekdays } from "../models/preset.schema";

type PresetItemProps = {
  preset: Preset;
  onClick: ({ open, id }: { open: boolean; id: string }) => void;
};

function describe(preset: Preset) {
  if (preset.hint) return preset.hint;

  const rule = preset.rule;
  if (rule.type === "cycle") return `${rule.work} раб., ${rule.off} вых.`;
  if (rule.type === "weekdays") {
    const days = [1, 2, 3, 4, 5, 6, 0]
      .filter((day) => rule.days.includes(day))
      .map((day) => weekdays[day]);

    return `Рабочие дни: ${days.join(", ")}`;
  }
  return rule.type === "weekly" ? "Еженедельно" : "Один раз";
}

export default function PresetItem({ preset, onClick }: PresetItemProps) {
  const { isMobile } = useMediaQuery();
  return (
    <BasicSurface className={`h-full ${isMobile ? "" : "border border-border"}`}>
      <div className="flex h-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <Typography className="wrap-anywhere" weight="semibold">{preset.label}</Typography>

          <Typography type="body-sm" className="wrap-anywhere">{describe(preset)}</Typography>

          <div className="flex items-center gap-2">
            <Clock size={20} className="shrink-0" />
            <Typography type="body-sm">{preset.day[0]}–{preset.day[1]}</Typography>
          </div>
        </div>

        <Button
          variant="secondary"
          className="shrink-0"
          onPress={() => onClick({ open: true, id: preset.id })}
        >
          <Pencil />
          Изменить
        </Button>
      </div>
    </BasicSurface>
  );
}
