import {
  Button,
  Drawer,
  Input,
  Label,
  Form,
  TextField,
  FieldError,
  Select,
  ListBox,
  TimeField,
} from "@heroui/react";
import { parseTime } from "@internationalized/date";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type z } from "zod";
import { presetFormDefaults, presetFormSchema, weekdays } from "../models/preset.schema";
import { usePresetsActions } from "../store/presets.hooks";
import type { Preset } from "../store/types";
import { Trash } from "lucide-react";

type PresetFormValues = z.output<typeof presetFormSchema>;

type PresetFormProps = {
  id: Preset["id"] | null;
  isOpen: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
};

export default function PresetForm({ id, isOpen, onOpenChange }: PresetFormProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<z.input<typeof presetFormSchema>, unknown, PresetFormValues>({
    resolver: zodResolver(presetFormSchema),
    defaultValues: presetFormDefaults,
  });

  const { addPreset, getPresetById, editPreset, deletePreset } = usePresetsActions();
  const ruleType = watch("ruleType");

  useEffect(() => {
    if (isOpen) {
      const preset = id ? getPresetById(id) : null;
      reset(preset ? {
        label: preset.label,
        hint: preset.hint,
        ruleType: preset.rule.type,
        cycleWork: preset.rule.type === "cycle" ? preset.rule.work : presetFormDefaults.cycleWork,
        cycleOff: preset.rule.type === "cycle" ? preset.rule.off : presetFormDefaults.cycleOff,
        weekdays: preset.rule.type === "weekdays" ? preset.rule.days : presetFormDefaults.weekdays,
        dayStart: preset.day[0],
        dayEnd: preset.day[1],
      } : presetFormDefaults);
    }
  }, [id, isOpen, getPresetById, reset]);

  function onSubmit(values: PresetFormValues) {
    let rule: Preset["rule"];

    if (values.ruleType === "cycle") {
      rule = { type: "cycle", work: values.cycleWork, off: values.cycleOff };
    } else if (values.ruleType === "weekdays") {
      rule = { type: "weekdays", days: values.weekdays };
    } else {
      rule = { type: values.ruleType };
    }

    const day: Preset["day"] = [values.dayStart, values.dayEnd];
    const data = {
      label: values.label,
      hint: values.hint,
      rule,
      day,
      night: id ? getPresetById(id).night : day,
    };

    if (id) {
      editPreset({ ...getPresetById(id), ...data });
    } else {
      addPreset(data);
    }

    handleChange();
  }

  function handleChange() {
    reset();
    onOpenChange(false);
  }

  return (
    <Form validationBehavior="aria" onSubmit={handleSubmit(onSubmit)}>
      <Drawer.Body>
        <div className="flex flex-col gap-4 mt-2">
          <Controller
            name="label"
            control={control}
            render={({ field }) => (
              <TextField
                value={field.value}
                onChange={field.onChange}
                isInvalid={Boolean(errors.label)}
                className="flex flex-col gap-2"
              >
                <Label htmlFor="preset-label">Название</Label>

                <Input
                  ref={field.ref}
                  name={field.name}
                  onBlur={field.onBlur}
                  variant="secondary"
                  id="preset-label"
                  placeholder="Например: Моя смена"
                  type="text"
                />
                <FieldError>{errors.label?.message}</FieldError>
              </TextField>
            )}
          />

          <Controller
            name="hint"
            control={control}
            render={({ field }) => (
              <TextField
                value={field.value}
                onChange={field.onChange}
                className="flex flex-col gap-2"
              >
                <Label htmlFor="preset-hint">Описание</Label>

                <Input
                  ref={field.ref}
                  name={field.name}
                  onBlur={field.onBlur}
                  variant="secondary"
                  id="preset-hint"
                  placeholder="Краткое описание (необязательно)"
                  type="text"
                />
              </TextField>
            )}
          />

          <Controller
            name="ruleType"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onChange={field.onChange} variant="secondary">
                <Label>Тип повторения</Label>
                <Select.Trigger onBlur={field.onBlur} ref={field.ref}>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="once" textValue="Один раз">Один раз<ListBox.ItemIndicator /></ListBox.Item>
                    <ListBox.Item id="weekly" textValue="Еженедельно">Еженедельно<ListBox.ItemIndicator /></ListBox.Item>
                    <ListBox.Item id="cycle" textValue="Цикл">Цикл<ListBox.ItemIndicator /></ListBox.Item>
                    <ListBox.Item id="weekdays" textValue="Дни недели">Дни недели<ListBox.ItemIndicator /></ListBox.Item>
                  </ListBox>
                </Select.Popover>
              </Select>
            )}
          />

          {ruleType === "cycle" && (
            <div className="flex gap-2">
              <label className="flex flex-1 flex-col gap-2">
                Рабочих дней
                <Input type="number" min={1} max={30} variant="secondary" {...register("cycleWork")} />
              </label>
              <label className="flex flex-1 flex-col gap-2">
                Выходных дней
                <Input type="number" min={1} max={30} variant="secondary" {...register("cycleOff")} />
              </label>
              {(errors.cycleWork || errors.cycleOff) && <p role="alert">Укажите число от 1 до 30</p>}
            </div>
          )}

          {ruleType === "weekdays" && (
            <Controller
              name="weekdays"
              control={control}
              render={({ field }) => (
                <Select
                  selectionMode="multiple"
                  value={(field.value ?? []).map(String)}
                  onChange={(value) => field.onChange(Array.isArray(value) ? value.map(Number) : [])}
                  isInvalid={Boolean(errors.weekdays)}
                  placeholder="Выберите дни"
                  variant="secondary"
                >
                  <Label>Рабочие дни недели</Label>
                  <Select.Trigger onBlur={field.onBlur} ref={field.ref}>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {weekdays.map((day, index) => (
                        <ListBox.Item key={index} id={String(index)} textValue={day}>
                          {day}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                  <FieldError>{errors.weekdays?.message}</FieldError>
                </Select>
              )}
            />
          )}

          <div className="flex gap-2">
            {([ ["dayStart", "Начало смены"], ["dayEnd", "Конец смены"] ] as const).map(([name, label]) => (
              <Controller
                key={name}
                name={name}
                control={control}
                render={({ field }) => (
                  <TimeField
                    className="flex-1 min-w-0"
                    value={field.value ? parseTime(field.value) : null}
                    onChange={(value) => field.onChange(value ? value.toString().slice(0, 5) : "")}
                    onBlur={field.onBlur}
                    isInvalid={Boolean(errors[name])}
                    hourCycle={24}
                  >
                    <Label>{label}</Label>
                    <TimeField.Group variant="secondary">
                      <TimeField.Input>
                        {(segment) => <TimeField.Segment segment={segment} />}
                      </TimeField.Input>
                    </TimeField.Group>
                    <FieldError>{errors[name]?.message}</FieldError>
                  </TimeField>
                )}
              />
            ))}
          </div>
        </div>
      </Drawer.Body>

      <Drawer.Footer>
        {id && (
          <Button
            type="button"
            variant="danger-soft"
            onPress={() => {
              deletePreset(id);
              handleChange();
            }}
          >
            <Trash />
            Удалить
          </Button>
        )}

        <Button slot="close" type="button" variant="secondary">
          Отмена
        </Button>

        <Button type="submit" isDisabled={!isDirty}>
          Подтвердить
        </Button>
      </Drawer.Footer>
    </Form>
  );
}
