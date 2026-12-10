import { Check, Moon, Smartphone, Sun } from "lucide-react";
import { useGetTheme, useSettingsActions } from "../store/settings/settings.hooks";
import type { Theme } from "../store/settings/types";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const options = [
  {
    value: "light",
    title: "Светлая",
    icon: Sun,
    tint: "bg-amber-200 text-amber-800 app-light:bg-accent app-light:text-accent-foreground",
  },
  {
    value: "dark",
    title: "Тёмная",
    icon: Moon,
    tint: "bg-indigo-200 text-indigo-800 app-light:bg-foreground app-light:text-background",
  },
  {
    value: "system",
    title: "Системная",
    icon: Smartphone,
    tint: "bg-emerald-200 text-emerald-800 app-light:bg-(--app-olive-tint) app-light:text-foreground",
  },
] satisfies { value: Theme; title: string; icon: typeof Sun; tint: string }[];

export default function ThemeSettings() {
  const theme = useGetTheme();
  const { setTheme } = useSettingsActions();

  return (
    <SettingsSection title="Тема приложения">
      <div
        role="radiogroup"
        aria-label="Тема приложения"
        className="@3xl:grid @3xl:grid-cols-3 @3xl:gap-2"
      >
        {options.map(({ value, ...option }) => (
          <SettingsRow
            key={value}
            {...option}
            className="@3xl:gap-2 @3xl:aria-checked:bg-accent-soft @3xl:aria-checked:hover:bg-accent-soft"
            role="radio"
            aria-checked={theme === value}
            onClick={() => setTheme(value)}
          >
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${theme === value ? "border-accent bg-accent text-accent-foreground" : "border-muted/30"}`}
            >
              {theme === value && (
                <Check className="size-3.5" strokeWidth={3} />
              )}
            </span>
          </SettingsRow>
        ))}
      </div>
    </SettingsSection>
  );
}
