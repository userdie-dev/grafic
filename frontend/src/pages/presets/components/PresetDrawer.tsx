import { Drawer } from "@heroui/react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { useEffect, type Dispatch } from "react";
import type { Preset } from "../store/types";
import { usePresetsActions } from "../store/presets.hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { presetFormDefaults, presetFormSchema } from "../models/preset.schema";
import PresetForm from "./PresetForm";

type PresetFormValues = z.output<typeof presetFormSchema>;

type PresetDrawerProps = {
  isOpen: boolean;
  onOpenChange: Dispatch<React.SetStateAction<boolean>>;
  id: Preset["id"] | null;
};

export function PresetDrawer({ isOpen, onOpenChange, id }: PresetDrawerProps) {
  const form = useForm<z.input<typeof presetFormSchema>, unknown, PresetFormValues>({
    resolver: zodResolver(presetFormSchema),
    defaultValues: presetFormDefaults,
  });
  const { handleSubmit, reset, watch } = form;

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
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Backdrop>
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{id ? "Изменить пресет" : "Создать пресет"}</Drawer.Heading>
            </Drawer.Header>

            <PresetForm
              form={form}
              ruleType={ruleType}
              onSubmit={handleSubmit(onSubmit)}
              onDelete={id ? () => {
                deletePreset(id);
                handleChange();
              } : undefined}
            />
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
