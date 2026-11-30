import { PresetSchemaValues } from "../models/preset.schema";

export type Preset = PresetSchemaValues;

export interface PresetsState {
  presets: Preset[];
}

export interface PresetsActions {
  addPreset: (preset: Omit<Preset, "id">) => void;

  editPreset: (preset: Preset) => void;

  deletePreset: (id: Preset["id"]) => void;

  getPresetById: (id: Preset["id"]) => Preset;
}

export interface PresetsStore extends PresetsState {
  actions: PresetsActions;
}
