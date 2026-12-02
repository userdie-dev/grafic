import type { SettingsStore } from "./types";

export const getThemeSelector = (state: SettingsStore) => state.theme;

export const getFreeDaysSelector = (state: SettingsStore) => state.freeDays;

export const getFreeHoursSelector = (state: SettingsStore) => state.freeHours;

export const settingsActionsSelector = (state: SettingsStore) => state.actions;
