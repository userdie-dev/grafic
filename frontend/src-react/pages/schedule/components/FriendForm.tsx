import { Button, ColorSwatchPicker, Drawer, FieldError, Form, Input, Label, TextField, parseColor } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { colors } from "../../groups/models/group.schema";
import { friendFormSchema, type FriendFormValues } from "../models/friend.schema";
import { useFriendsActions } from "../store/friends.hooks";
import type { Friend } from "../store/types";
import { platformColors, platformLabels, SocialIcon } from "./FriendItem";

type FriendFormProps = { friend: Friend; onClose: () => void };

export default function FriendForm({ friend, onClose }: FriendFormProps) {
  const { control, handleSubmit, formState: { errors, isDirty } } = useForm<FriendFormValues>({
    resolver: zodResolver(friendFormSchema),
    defaultValues: { name: friend.name, color: friend.color },
  });
  const { editFriend } = useFriendsActions();
  const availableColors: readonly string[] = colors.includes(friend.color.toUpperCase() as typeof colors[number]) ? colors : [friend.color, ...colors];
  const socialLinks = friend.socialLinks ?? [];

  function onSubmit(values: FriendFormValues) {
    editFriend({ ...friend, ...values });
    onClose();
  }

  return (
    <Form validationBehavior="aria" onSubmit={handleSubmit(onSubmit)}>
      <Drawer.Body>
        <div className="flex flex-col gap-4 mt-2">
          <Controller name="name" control={control} render={({ field }) => (
            <TextField value={field.value} onChange={field.onChange} isInvalid={Boolean(errors.name)} className="flex flex-col gap-2">
              <Label htmlFor="friend-name">Имя</Label>
              <Input id="friend-name" ref={field.ref} name={field.name} onBlur={field.onBlur} variant="secondary" placeholder="Имя друга" />
              <FieldError>{errors.name?.message}</FieldError>
            </TextField>
          )} />
          <div className="flex flex-col gap-2">
            <Label>Цвет</Label>
            <Controller name="color" control={control} render={({ field }) => (
              <ColorSwatchPicker aria-label="Цвет друга" value={parseColor(field.value)} onChange={(value) => field.onChange(value.toString("hex").toUpperCase())} variant="square" size="xl">
                {availableColors.map((color) => (
                  <ColorSwatchPicker.Item key={color} color={color}>
                    <ColorSwatchPicker.Swatch />
                    <ColorSwatchPicker.Indicator />
                  </ColorSwatchPicker.Item>
                ))}
              </ColorSwatchPicker>
            )} />
            {errors.color && <p role="alert">{errors.color.message}</p>}
          </div>
          <section aria-label="Социальные сети" className="flex flex-col gap-2">
            <span>Социальные сети</span>
            {socialLinks.length ? (
              <div className="grid grid-cols-2 gap-2">
                {socialLinks.map((link) => (
                  <Button key={link.id} type="button" variant="secondary" size="sm" onPress={() => window.open(link.url, "_blank", "noopener,noreferrer")} className="h-auto min-h-12 w-full justify-start gap-3 p-3 transition-colors hover:bg-foreground/15 data-[hovered]:bg-foreground/15">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${platformColors[link.platform]}`}><SocialIcon platform={link.platform} size={24} /></span>
                    <span className="truncate text-sm font-medium">{platformLabels[link.platform]}</span>
                  </Button>
                ))}
              </div>
            ) : <span className="text-sm text-secondary">Нет социальных сетей</span>}
          </section>
        </div>
      </Drawer.Body>
      <Drawer.Footer>
        <Button type="button" variant="secondary" onPress={onClose}>Отмена</Button>
        <Button type="submit" isDisabled={!isDirty}>Сохранить</Button>
      </Drawer.Footer>
    </Form>
  );
}
