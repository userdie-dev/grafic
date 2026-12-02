import {
  Button,
  ColorSwatchPicker,
  FieldError,
  Form,
  Input,
  Label,
  Modal,
  TextField,
  parseColor,
} from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { type z } from "zod";
import { colors } from "../../groups/models/group.schema";
import {
  friendFormDefaults,
  friendFormSchema,
  type FriendFormValues,
} from "../models/friend.schema";
import type { Friend } from "../store/types";
import { platformColors, platformLabels, SocialIcon } from "../models/social-platform";
import { DeleteButton } from "@/shared/components/DeleteButton/DeleteButton";

type FriendFormProps = {
  friend?: Friend;
  onClose: () => void;
  onSave: (values: FriendFormValues) => void;
  onDelete?: () => void;
  isDeleting?: boolean;
};

export default function FriendForm({
  friend,
  onClose,
  onSave,
  onDelete,
  isDeleting,
}: FriendFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<z.input<typeof friendFormSchema>, unknown, FriendFormValues>({
    resolver: zodResolver(friendFormSchema),
    defaultValues: {
      name: friend?.name ?? friendFormDefaults.name,
      color: friend?.color ?? friendFormDefaults.color,
    },
  });
  const availableColors: readonly string[] =
    friend &&
    !colors.includes(friend.color.toUpperCase() as (typeof colors)[number])
      ? [friend.color, ...colors]
      : colors;
  const socialLinks = friend?.socialLinks ?? [];

  return (
    <Form validationBehavior="aria" onSubmit={handleSubmit(onSave)}>
      <Modal.Body className="flex flex-col gap-6 py-4">
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              value={field.value}
              onChange={field.onChange}
              isInvalid={Boolean(errors.name)}
              className="flex flex-col gap-2"
            >
              <Label htmlFor="friend-name">Имя</Label>
              <Input
                id="friend-name"
                ref={field.ref}
                name={field.name}
                onBlur={field.onBlur}
                variant="secondary"
                placeholder="Имя друга"
              />
              <FieldError>{errors.name?.message}</FieldError>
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
                aria-label="Цвет друга"
                value={parseColor(field.value ?? friendFormDefaults.color)}
                onChange={(value) =>
                  field.onChange(value.toString("hex").toUpperCase())
                }
                variant="square"
                size="xl"
              >
                {availableColors.map((color) => (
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
        {socialLinks.length > 0 && (
          <section aria-label="Социальные сети" className="flex flex-col gap-2">
            <span>Социальные сети</span>
            <div className="grid grid-cols-2 gap-2">
              {socialLinks.map((link) => (
                <Button
                  key={link.id}
                  type="button"
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    window.open(link.url, "_blank", "noopener,noreferrer")
                  }
                  className="h-auto min-h-12 w-full justify-start gap-3 p-3 transition-colors hover:bg-foreground/15 data-[hovered]:bg-foreground/15"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${platformColors[link.platform]}`}
                  >
                    <SocialIcon platform={link.platform} size={24} />
                  </span>
                  <span className="truncate text-sm font-medium">
                    {platformLabels[link.platform]}
                  </span>
                </Button>
              ))}
            </div>
          </section>
        )}
      </Modal.Body>
      <Modal.Footer className="pt-4">
        {friend && onDelete && (
          <DeleteButton isPending={isDeleting} onPress={onDelete} />
        )}
        <Button
          type="button"
          variant="secondary"
          isDisabled={isDeleting}
          onPress={onClose}
        >
          Отмена
        </Button>

        <Button
          type="submit"
          isDisabled={isDeleting || (Boolean(friend) && !isDirty)}
        >
          {friend ? "Сохранить" : "Добавить"}
        </Button>
      </Modal.Footer>
    </Form>
  );
}
