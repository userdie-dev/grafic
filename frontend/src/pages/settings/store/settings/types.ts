export type Theme = "light" | "dark" | "system";

export interface SettingsState {
  theme: Theme;
  freeDays: boolean;
  freeHours: boolean;
}

export interface SettingsActions {
  setTheme: (theme: Theme) => void;
  setFreeDays: (freeDays: boolean) => void;
  setFreeHours: (freeHours: boolean) => void;
}

export interface SettingsStore extends SettingsState {
  actions: SettingsActions;
}
