import {
  Button,
  Drawer,
  Input,
  Label,
  ColorSwatchPicker,
  Form,
  TextField,
  FieldError,
  parseColor,
} from "@heroui/react";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { type z } from "zod";
import { colors, groupSchema } from "../models/group.schema";
import { useGroupsActions } from "../store/groups.hooks";
import type { Group } from "../store/types";
import { Trash } from "lucide-react";

const groupFormSchema = groupSchema.pick({ title: true, color: true });
type GroupFormValues = z.output<typeof groupFormSchema>;

type GroupFormProps = {
  id: Group["id"] | null;
  isOpen: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
};

export default function GroupForm({
  id,
  isOpen,
  onOpenChange,
}: GroupFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<z.input<typeof groupFormSchema>, unknown, GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: { title: "", color: colors[0] },
  });

  const { addGroup, getGroupById, editGroup, deleteGroup } = useGroupsActions();

  useEffect(() => {
    if (isOpen) {
      const group = id ? getGroupById(id) : null;
      reset({ title: group?.title ?? "", color: group?.color ?? colors[0] });
    }
  }, [id, isOpen, getGroupById, reset]);

  function onSubmit(values: GroupFormValues) {
    if (id) {
      editGroup({ ...getGroupById(id), ...values });
    } else {
      addGroup(values);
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
        </div>
      </Drawer.Body>

      <Drawer.Footer>
        {id && (
          <Button
            type="button"
            variant="danger-soft"
            onPress={() => {
              deleteGroup(id);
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
