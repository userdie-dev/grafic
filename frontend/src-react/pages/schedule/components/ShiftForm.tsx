import { Button, Drawer, FieldError, Form, Label, ListBox, Select, TextArea, TextField, TimeField } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { parseTime } from "@internationalized/date";
import { addDays, format, parseISO } from "date-fns";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { BUILTIN_PRESETS, works } from "../../../../src/lib/presets";
import { useGetPresets } from "../../presets/store/presets.hooks";
import { useSaveMyShifts } from "@/shared/api/queries";
import { shiftFormDefaults, shiftFormSchema } from "../models/shift.schema";

type ShiftFormValues = z.output<typeof shiftFormSchema>;

export default function ShiftForm({ date, onClose, onSavingChange }: { date: string; onClose: () => void; onSavingChange: (saving: boolean) => void }) {
  const presets = [...BUILTIN_PRESETS, ...useGetPresets()];
  const save = useSaveMyShifts();
  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<z.input<typeof shiftFormSchema>, unknown, ShiftFormValues>({
    resolver: zodResolver(shiftFormSchema),
    defaultValues: shiftFormDefaults,
  });
  const mode = watch("mode");
  const preset = presets.find((item) => item.id === watch("presetId")) ?? presets[0]!;

  async function submit(values: ShiftFormValues) {
    const first = parseISO(date);
    const selectedPreset = presets.find((item) => item.id === values.presetId) ?? presets[0]!;
    const rule = selectedPreset.rule;
    const days = values.mode === "single" || rule.type === "once" ? 1 : 366;
    const shifts = Array.from({ length: days }, (_, offset) => {
      const day = addDays(first, offset);
      const matches = values.mode === "single" || (rule.type === "weekly" ? offset % 7 === 0 : works(selectedPreset, offset, day.getDay()));
      return matches ? { date: format(day, "yyyy-MM-dd"), start: values.start, end: values.end, note: values.note || undefined } : null;
    }).filter((item) => item !== null);
    onSavingChange(true);
    try {
      await save.mutateAsync(shifts);
      onClose();
    } catch { /* The error is shown below. */ } finally {
      onSavingChange(false);
    }
  }

  return (
    <Form validationBehavior="aria" onSubmit={handleSubmit(submit)}>
      <Drawer.Body className="flex flex-col gap-4 py-4">
        <Controller name="mode" control={control} render={({ field }) => (
          <Select value={field.value} onChange={field.onChange} variant="secondary">
            <Label>Тип графика</Label>
            <Select.Trigger onBlur={field.onBlur} ref={field.ref}><Select.Value /><Select.Indicator /></Select.Trigger>
            <Select.Popover><ListBox>
              <ListBox.Item id="single" textValue="Один день">Один день<ListBox.ItemIndicator /></ListBox.Item>
              <ListBox.Item id="preset" textValue="Пресет">Пресет<ListBox.ItemIndicator /></ListBox.Item>
            </ListBox></Select.Popover>
          </Select>
        )} />
        {mode === "preset" && <Controller name="presetId" control={control} render={({ field }) => (
          <Select value={field.value} onChange={(value) => {
            field.onChange(value);
            const next = presets.find((item) => item.id === value);
            if (next) { setValue("start", next.day[0]); setValue("end", next.day[1]); }
          }} variant="secondary">
            <Label>Пресет</Label>
            <Select.Trigger onBlur={field.onBlur} ref={field.ref}><Select.Value /><Select.Indicator /></Select.Trigger>
            <Select.Popover><ListBox>{presets.map((item) => (
              <ListBox.Item key={item.id} id={item.id} textValue={item.label}>{item.label}<ListBox.ItemIndicator /></ListBox.Item>
            ))}</ListBox></Select.Popover>
          </Select>
        )} />}
        {mode === "preset" && preset.hint && <p className="text-sm opacity-70">{preset.hint}</p>}
        <div className="flex gap-2">
          {([["start", "Начало"], ["end", "Конец"]] as const).map(([name, label]) => (
            <Controller key={name} name={name} control={control} render={({ field }) => (
              <TimeField className="flex-1 min-w-0" value={field.value ? parseTime(field.value) : null}
                onChange={(value) => field.onChange(value ? value.toString().slice(0, 5) : "")}
                onBlur={field.onBlur} isInvalid={Boolean(errors[name])} hourCycle={24}>
                <Label>{label}</Label>
                <TimeField.Group variant="secondary"><TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input></TimeField.Group>
                <FieldError>{errors[name]?.message}</FieldError>
              </TimeField>
            )} />
          ))}
        </div>
        <Controller name="note" control={control} render={({ field }) => (
          <TextField value={field.value} onChange={field.onChange} isInvalid={Boolean(errors.note)} className="flex flex-col gap-2">
            <Label htmlFor="shift-note">Заметка</Label>
            <TextArea id="shift-note" ref={field.ref} name={field.name} onBlur={field.onBlur} variant="secondary" maxLength={200} rows={3} />
            <FieldError>{errors.note?.message}</FieldError>
          </TextField>
        )} />
        {save.isError && <p role="alert">Не удалось сохранить смены. Попробуйте ещё раз.</p>}
      </Drawer.Body>
      <Drawer.Footer>
        <Button type="button" variant="secondary" onPress={onClose} isDisabled={save.isPending}>Отмена</Button>
        <Button type="submit" isDisabled={save.isPending}>{save.isPending ? "Сохранение…" : "Сохранить"}</Button>
      </Drawer.Footer>
    </Form>
  );
}

