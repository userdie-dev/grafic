import { Button, ScrollShadow, ToggleButton } from "@heroui/react";
import { getLocalTimeZone, today } from "@internationalized/date";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import {
  useGetFreeDays,
  useGetFreeHours,
  useSettingsActions,
} from "../settings/store/settings/settings.hooks";
import FriendList from "./components/FriendList";
import MonthCalendar from "./components/MonthCalendar";
import ScheduleEditor from "./components/ScheduleEditor";
import ShiftModal from "./components/ShiftModal";
import { useGetFriends } from "./store/friends.hooks";
import "./schedule.css";

export default function Page() {
  const [selectedDate, setSelectedDate] = useState(() => today(getLocalTimeZone()));
  const [shiftDate, setShiftDate] = useState<string | null>(null);
  const friends = useGetFriends();
  const showFreeDays = useGetFreeDays();
  const showFreeHours = useGetFreeHours();
  const { setFreeDays, setFreeHours } = useSettingsActions();

  return (
    <main className="h-full">
      <ScrollShadow className="flex h-full flex-col gap-4">
        <I18nProvider locale="ru-RU">
          <MonthCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            showFreeDays={showFreeDays}
            showFreeHours={showFreeHours}
          />

          {friends.length > 0 && (
            <div className="flex gap-2 my-2 justify-between">
              <ToggleButton className="w-full" isSelected={showFreeDays} onChange={setFreeDays}>
                Свободные дни
              </ToggleButton>
              <ToggleButton className="w-full" isSelected={showFreeHours} onChange={setFreeHours}>
                Свободные часы
              </ToggleButton>
            </div>
          )}

          <Button size="lg" className="min-h-12 w-full" onPress={() => setShiftDate(selectedDate.toString())}>
            + Добавить смену
          </Button>

          <ScheduleEditor />
        </I18nProvider>

        <FriendList />

        {shiftDate && (
          <ShiftModal date={shiftDate} onClose={() => setShiftDate(null)} />
        )}
      </ScrollShadow>
    </main>
  );
}
