import { usePresetsStore } from "./presets.store";
import { getPresetsSelector, presetsActionsSelector } from "./selectors";
import { PresetsStore } from "./types";

export const useGetPresets = (): PresetsStore["presets"] =>
  usePresetsStore(getPresetsSelector);

export const usePresetsActions = (): PresetsStore["actions"] =>
  usePresetsStore(presetsActionsSelector);
