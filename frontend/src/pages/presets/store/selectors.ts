import { PresetsStore } from "./types";

export const getPresetsSelector = (state: PresetsStore) => state.presets;

export const presetsActionsSelector = (state: PresetsStore) => state.actions;
