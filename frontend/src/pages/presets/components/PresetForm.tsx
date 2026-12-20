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
import type { ComponentProps } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { parseTime } from "@internationalized/date";
import { weekdays, type presetFormSchema } from "../models/preset.schema";
import { DeleteButton } from "@/shared/components/DeleteButton/DeleteButton";

type PresetFormProps = {
  form: Pick<UseFormReturn<z.input<typeof presetFormSchema>, unknown, z.output<typeof presetFormSchema>>, "control" | "formState" | "register">;
  ruleType: z.input<typeof presetFormSchema>["ruleType"];
  onDelete?: () => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function PresetForm({ form, ruleType, onSubmit, onDelete }: PresetFormProps) {
  const { control, register, formState: { errors, isDirty } } = form;

  return (
    <Form validationBehavior="aria" onSubmit={onSubmit}>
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
        {onDelete && <DeleteButton onPress={onDelete} />}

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
