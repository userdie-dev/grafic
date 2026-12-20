import { Button, Checkbox, Drawer, FieldError, Form, Label, ListBox, Select, TextArea, TextField, TimeField, Typography } from "@heroui/react";
import type { ComponentProps } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { parseTime } from "@internationalized/date";
import type { Preset } from "@/shared/lib/presets";
import type { shiftFormSchema } from "../models/shift.schema";

type ShiftFormProps = {
  form: Pick<UseFormReturn<z.input<typeof shiftFormSchema>, unknown, z.output<typeof shiftFormSchema>>, "control" | "formState">;
  mode: z.input<typeof shiftFormSchema>["mode"];
  preset: Preset;
  presets: Preset[];
  blockedMessage?: string;
  isPending: boolean;
  isError: boolean;
  onClose: () => void;
  onSelectPreset: (value: string | number | null) => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function ShiftForm({
  form,
  mode,
  preset,
  presets,
  blockedMessage,
  isPending,
  isError,
  onClose,
  onSelectPreset,
  onSubmit,
}: ShiftFormProps) {
  const { control, formState: { errors } } = form;

  return (
    <Form validationBehavior="aria" onSubmit={onSubmit}>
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
          <Select value={preset.id} onChange={(value) => {
            field.onChange(value);
            onSelectPreset(value);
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
        <Controller name="includeDaysOff" control={control} render={({ field }) => (
          <Checkbox name={field.name} isSelected={field.value} onChange={field.onChange} onBlur={field.onBlur}>
            <Checkbox.Content className="min-h-10">
              <Checkbox.Control className="size-5 [--border-width-field:2px] [--field-border:var(--muted)] [--field-border-hover:var(--foreground)]">
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label>Работать в выходные и праздники</Label>
            </Checkbox.Content>
          </Checkbox>
        )} />
        {blockedMessage && (
          <Typography type="body-sm" color="muted">
            {blockedMessage}
          </Typography>
        )}
        <Controller name="note" control={control} render={({ field }) => (
          <TextField value={field.value} onChange={field.onChange} isInvalid={Boolean(errors.note)} className="flex flex-col gap-2">
            <Label htmlFor="shift-note">Заметка</Label>
            <TextArea id="shift-note" ref={field.ref} name={field.name} onBlur={field.onBlur} variant="secondary" maxLength={200} rows={3} />
            <FieldError>{errors.note?.message}</FieldError>
          </TextField>
        )} />
        {isError && <p role="alert">Не удалось сохранить смены. Попробуйте ещё раз.</p>}
      </Drawer.Body>
      <Drawer.Footer>
        <Button type="button" variant="secondary" onPress={onClose} isDisabled={isPending}>Отмена</Button>
        <Button type="submit" isDisabled={isPending || Boolean(blockedMessage)}>{isPending ? "Сохранение…" : "Сохранить"}</Button>
      </Drawer.Footer>
    </Form>
  );
}
