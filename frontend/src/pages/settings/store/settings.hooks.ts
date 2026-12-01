import { useSettingsStore } from "./settings.store";
import {
  getThemeSelector,
  getFreeDaysSelector,
  getFreeHoursSelector,
  settingsActionsSelector,
} from "./selectors";
import type { SettingsStore } from "./types";

export const useGetTheme = (): SettingsStore["theme"] =>
  useSettingsStore(getThemeSelector);

export const useGetFreeDays = (): SettingsStore["freeDays"] =>
  useSettingsStore(getFreeDaysSelector);

export const useGetFreeHours = (): SettingsStore["freeHours"] =>
  useSettingsStore(getFreeHoursSelector);

export const useSettingsActions = (): SettingsStore["actions"] =>
  useSettingsStore(settingsActionsSelector);
