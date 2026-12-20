import { Drawer } from "@heroui/react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { format, isWeekend, parseISO } from "date-fns";
import { useRef, useState } from "react";
import { BUILTIN_PRESETS } from "@/shared/lib/presets";
import { holidayName } from "@/shared/lib/holidays";
import { useGetPresets } from "../../presets/store/presets.hooks";
import { useSaveMyShifts } from "@/shared/api/queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { shiftFormDefaults, shiftFormSchema } from "../models/shift.schema";
import ShiftForm from "./ShiftForm";

type ShiftFormValues = z.output<typeof shiftFormSchema>;

export default function ShiftModal({ date, onClose }: { date: string; onClose: () => void }) {
  const [isSaving, setIsSaving] = useState(false);

  const presets = [...BUILTIN_PRESETS, ...useGetPresets()];
  const save = useSaveMyShifts();
  const seriesRequest = useRef<{ payload: string; id: string } | null>(null);
  const form = useForm<z.input<typeof shiftFormSchema>, unknown, ShiftFormValues>({
    resolver: zodResolver(shiftFormSchema),
    defaultValues: shiftFormDefaults,
  });
  const { handleSubmit, setValue, watch } = form;
  const mode = watch("mode");
  const preset = presets.find((item) => item.id === watch("presetId")) ?? presets[0]!;
  const rule = mode === "preset" ? preset.rule : { type: "once" } as const;
  const weekend = isWeekend(parseISO(date));
  const onlyDaysOff =
    (rule.type === "once" && (weekend || Boolean(holidayName(date)))) ||
    (rule.type === "weekly" && weekend) ||
    (rule.type === "weekdays" && rule.days.every((day) => day === 0 || day === 6));
  const blocked = onlyDaysOff && !watch("includeDaysOff");

  async function submit(values: ShiftFormValues) {
    if (onlyDaysOff && !values.includeDaysOff) return;
    const shift = { date, start: values.start, end: values.end, note: values.note || undefined };
    setIsSaving(true);
    try {
      if (rule.type === "once") {
        await save.mutateAsync([shift]);
      } else {
        const series = { ...shift, rule, presetName: preset.label, includeDaysOff: values.includeDaysOff };
        const payload = JSON.stringify(series);
        if (seriesRequest.current?.payload !== payload) {
          seriesRequest.current = { payload, id: crypto.randomUUID() };
        }
        await save.mutateAsync({ ...series, requestId: seriesRequest.current.id });
      }
      onClose();
    } catch { /* The error is shown below. */ } finally {
      setIsSaving(false);
    }
  }

  function selectPreset(value: string | number | null) {
    const next = presets.find((item) => item.id === value);
    if (next) {
      setValue("start", next.day[0]);
      setValue("end", next.day[1]);
    }
  }

  const blockedMessage = blocked
    ? rule.type === "once"
      ? "Выбранная дата — выходной или праздник."
      : "В этом графике смены выпадают только на выходные."
    : undefined;

  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open && !isSaving) onClose(); }}>
      <Drawer.Backdrop>
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>Добавить смену — {format(parseISO(date), "dd.MM.yyyy")}</Drawer.Heading>
            </Drawer.Header>
            <ShiftForm
              form={form}
              mode={mode}
              preset={preset}
              presets={presets}
              blockedMessage={blockedMessage}
              isPending={save.isPending}
              isError={save.isError}
              onClose={onClose}
              onSelectPreset={selectPreset}
              onSubmit={handleSubmit(submit)}
            />
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
