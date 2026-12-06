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
    <main className="@container h-full">
      <ScrollShadow className="h-full">
        <I18nProvider locale="ru-RU">
          <div className="flex flex-col gap-4 @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_15rem] @3xl:items-start @3xl:gap-5 @5xl:grid-cols-[minmax(0,1fr)_17rem]">
            <MonthCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              showFreeDays={showFreeDays}
              showFreeHours={showFreeHours}
            />

            <div className="flex flex-col gap-4 @xl:@max-3xl:grid @xl:@max-3xl:grid-cols-2 @3xl:gap-3 @3xl:rounded-3xl @3xl:border @3xl:border-border @3xl:bg-surface @3xl:p-4">
              {friends.length > 0 && (
                <div className="my-2 flex gap-2 @xl:@max-3xl:col-span-2 @3xl:my-0 @3xl:flex-col @3xl:border-b @3xl:border-border @3xl:pb-3">
                  <ToggleButton className="min-w-0 flex-1 @3xl:min-h-10" isSelected={showFreeDays} onChange={setFreeDays}>
                    Свободные дни
                  </ToggleButton>
                  <ToggleButton className="min-w-0 flex-1 @3xl:min-h-10" isSelected={showFreeHours} onChange={setFreeHours}>
                    Свободные часы
                  </ToggleButton>
                </div>
              )}

              <Button size="lg" className="min-h-12 w-full" onPress={() => setShiftDate(selectedDate.toString())}>
                + Добавить смену
              </Button>

              <ScheduleEditor />
              <FriendList />
            </div>
          </div>
        </I18nProvider>

        {shiftDate && (
          <ShiftModal date={shiftDate} onClose={() => setShiftDate(null)} />
        )}
      </ScrollShadow>
    </main>
  );
}
