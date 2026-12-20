import {
  Button,
  Drawer,
  Input,
  Label,
  ColorSwatchPicker,
  ListBox,
  Select,
  Form,
  TextField,
  FieldError,
  parseColor,
} from "@heroui/react";
import type { ComponentProps } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import { colors, type groupFormSchema } from "../models/group.schema";
import type { Friend } from "@/pages/schedule/store/types";
import { DeleteButton } from "@/shared/components/DeleteButton/DeleteButton";

type GroupFormProps = {
  form: Pick<UseFormReturn<z.input<typeof groupFormSchema>, unknown, z.output<typeof groupFormSchema>>, "control" | "formState">;
  friends: Friend[];
  onDelete?: () => void;
  onSubmit: NonNullable<ComponentProps<typeof Form>["onSubmit"]>;
};

export default function GroupForm({ form, friends, onSubmit, onDelete }: GroupFormProps) {
  const { control, formState: { errors, isDirty } } = form;

  return (
    <Form validationBehavior="aria" onSubmit={onSubmit}>
      <Drawer.Body>
        <div className="flex flex-col gap-4 mt-2">
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <TextField
                value={field.value ?? ""}
                onChange={field.onChange}
                isInvalid={Boolean(errors.title)}
                className="flex flex-col gap-2"
              >
                <Label htmlFor="title">Название</Label>

                <Input
                  ref={field.ref}
                  name={field.name}
                  onBlur={field.onBlur}
                  variant="secondary"
                  id="title"
                  placeholder="Например: Работа, Семья, Друзья"
                  type="text"
                />
                <FieldError>{errors.title?.message}</FieldError>
              </TextField>
            )}
          />

          <div className="flex flex-col gap-2">
            <Label>Цвет</Label>

            <Controller
              name="color"
              control={control}
              render={({ field }) => (
                <ColorSwatchPicker
                  value={field.value ? parseColor(field.value) : undefined}
                  onChange={(value) =>
                    field.onChange(value.toString("hex").toUpperCase())
                  }
                  variant="square"
                  size="xl"
                >
                  {colors.map((color) => (
                    <ColorSwatchPicker.Item key={color} color={color}>
                      <ColorSwatchPicker.Swatch />
                      <ColorSwatchPicker.Indicator />
                    </ColorSwatchPicker.Item>
                  ))}
                </ColorSwatchPicker>
              )}
            />
            {errors.color && <p role="alert">{errors.color.message}</p>}
          </div>
          <Controller
            name="users"
            control={control}
            render={({ field }) => (
              <Select
                selectionMode="multiple"
                value={(field.value ?? []).filter((id) => friends.some((friend) => friend.id === id))}
                onChange={(value) => {
                  const missing = (field.value ?? []).filter((id) => !friends.some((friend) => friend.id === id));
                  field.onChange([...missing, ...(Array.isArray(value) ? value.map(String) : [])]);
                }}
                placeholder={friends.length ? "Выберите друзей" : "Сначала добавьте друзей"}
                isDisabled={friends.length === 0}
                variant="secondary"
                fullWidth
              >
                <Label>Участники</Label>
                <Select.Trigger className="h-auto min-h-12 py-2" onBlur={field.onBlur} ref={field.ref}>
                  <Select.Value className="min-w-0 flex-1">
                    {({ isPlaceholder, defaultChildren }) =>
                      isPlaceholder ? defaultChildren : (
                        <span className="flex max-h-7 flex-wrap gap-1.5 overflow-hidden">
                          {friends.filter((friend) => (field.value ?? []).includes(friend.id)).map((friend) => (
                              <span key={friend.id} className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-foreground/5 px-2 py-1 text-sm">
                                <span
                                  aria-hidden="true"
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: friend.color }}
                                />
                                <span>{friend.name}</span>
                              </span>
                          ))}
                        </span>
                      )
                    }
                  </Select.Value>
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {friends.map((friend) => (
                      <ListBox.Item key={friend.id} id={friend.id} textValue={friend.name}>
                        <span className="flex min-w-0 flex-1 items-center gap-3">
                          <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ backgroundColor: friend.color }} />
                          <Label className="truncate">{friend.name}</Label>
                        </span>
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            )}
          />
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
