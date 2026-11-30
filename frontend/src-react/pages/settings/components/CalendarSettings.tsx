import { CalendarDays, Clock } from "lucide-react";
import {
  useGetFreeDays,
  useGetFreeHours,
  useSettingsActions,
} from "../store/settings.hooks";
import { SettingsRow, SettingsSection } from "./SettingsSection";

export default function CalendarSettings() {
  const freeDays = useGetFreeDays();
  const freeHours = useGetFreeHours();
  const { setFreeDays, setFreeHours } = useSettingsActions();
  const rows = [
    {
      title: "Общие свободные дни",
      icon: CalendarDays,
      tint: "bg-emerald-200 text-emerald-800",
      checked: freeDays,
      toggle: () => setFreeDays(!freeDays),
    },
    {
      title: "Общие свободные часы",
      icon: Clock,
      tint: "bg-sky-200 text-sky-800",
      checked: freeHours,
      toggle: () => setFreeHours(!freeHours),
    },
  ];

  return (
    <SettingsSection title="Календарь">
      {rows.map(({ checked, toggle, ...row }) => (
        <SettingsRow
          key={row.title}
          {...row}
          role="switch"
          aria-checked={checked}
          onClick={toggle}
        >
          <span
            className={`flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? "bg-accent" : "bg-muted/30"}`}
          >
            <span
              className={`size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`}
            />
          </span>
        </SettingsRow>
      ))}
    </SettingsSection>
  );
}
