import { Button, Calendar, ToggleButton } from "@heroui/react";
import {
  getLocalTimeZone,
  parseDate,
  today,
  type CalendarDate,
} from "@internationalized/date";
import { useState } from "react";
import { UsersRound } from "lucide-react";
import { I18nProvider } from "react-aria-components";
import { useGetGroups } from "../../groups/store/groups.hooks";
import { commonFreeWindows } from "@/shared/lib/freeHours";
import { holidayName } from "@/shared/lib/holidays";
import {
  useGetFreeDays,
  useGetFreeHours,
  useSettingsActions,
} from "../../settings/store/settings/settings.hooks";
import { useCalendarSchedule } from "../store/calendar.hooks";
import { useGetFriends } from "../store/friends.hooks";
import DayChart from "./DayChart";

export default function MonthCalendar({
  onSelectDate,
}: {
  onSelectDate: (date: string) => void;
}) {
  const currentDate = today(getLocalTimeZone());
  const [focusedDate, setFocusedDate] = useState<CalendarDate>(currentDate);
  const [selectedDate, setSelectedDate] = useState<CalendarDate>(currentDate);
  const [chartDate, setChartDate] = useState<string | null>(null);
  const showFreeDays = useGetFreeDays();
  const showFreeHours = useGetFreeHours();
  const groups = useGetGroups();
  const friends = useGetFriends();
  const groupedFriends = new Set(groups.flatMap((group) => group.users));
  const monthStart = focusedDate.set({ day: 1 });
  const monthEnd = monthStart.add({ months: 1 }).subtract({ days: 1 });
  const { entries, loaded, peopleCount, isError } = useCalendarSchedule(
    monthStart.toString(),
    monthEnd.toString(),
  );
  const isCurrentMonth =
    focusedDate.year === currentDate.year &&
    focusedDate.month === currentDate.month;

  const freeDays = useGetFreeDays();
  const freeHours = useGetFreeHours();
  const { setFreeDays, setFreeHours } = useSettingsActions();

  return (
    <I18nProvider locale="ru-RU">
      <Calendar
        aria-label="Календарь расписания"
        className="schedule-calendar"
        firstDayOfWeek="mon"
        focusedValue={focusedDate}
        onFocusChange={setFocusedDate}
        value={selectedDate}
        onChange={(date) => {
          if (date) setSelectedDate(date);
        }}
      >
        <Calendar.Header className="schedule-calendar__header">
          <Calendar.NavButton slot="previous" aria-label="Предыдущий месяц" />
          <Calendar.Heading />
          <Calendar.NavButton slot="next" aria-label="Следующий месяц" />
        </Calendar.Header>
        <div className="schedule-calendar__return">
          {!isCurrentMonth && (
            <button type="button" onClick={() => setFocusedDate(currentDate)}>
              ← К текущему месяцу
            </button>
          )}
        </div>
        <Calendar.Grid weekdayStyle="short">
          <Calendar.GridHeader>
            {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
          </Calendar.GridHeader>
          <Calendar.GridBody>
            {(date) => {
              const key = date.toString();
              const dayEntries = entries.filter(
                (entry) => entry.shift.date === key,
              );
              const holiday = holidayName(key);
              const working = dayEntries.some((entry) => entry.personId === "me");
              const workingFriends = Array.from(new Map(dayEntries
                .filter((entry) => entry.personId !== "me" && !groupedFriends.has(entry.personId))
                .map((entry) => [entry.personId, entry])).values());
              const workingGroups = groups.filter((group) => dayEntries.some(
                (entry) => entry.personId !== "me" && group.users.includes(entry.personId),
              ));
              const common = loaded && peopleCount >= 2;
              const freeDay = common && showFreeDays && dayEntries.length === 0;
              const freeHours =
                common &&
                showFreeHours &&
                dayEntries.length > 0 &&
                commonFreeWindows(dayEntries.map((entry) => entry.shift))
                  .length > 0;
              return (
                <Calendar.Cell
                  date={date}
                  onClick={() => setChartDate(key)}
                  className={[
                    holiday && "schedule-calendar__holiday",
                    freeDay && "schedule-calendar__free-day",
                    freeHours && "schedule-calendar__free-hours",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="schedule-calendar__day" title={holiday}>
                    {date.day}
                  </span>
                  <span className="schedule-calendar__markers">
                    {working && (
                      <span className="schedule-calendar__work" role="img" aria-label="Моя рабочая смена" title="Моя рабочая смена" />
                    )}
                    {workingFriends.map((friend) => (
                      <span
                        key={friend.personId}
                        className="schedule-calendar__work"
                        style={{ background: friend.color }}
                        role="img"
                        aria-label={`Работает: ${friend.name}`}
                        title={friend.name}
                      />
                    ))}
                    {workingGroups.map((group) => (
                      <span key={group.id} role="img" aria-label={`Работает группа: ${group.title}`} title={group.title}>
                        <UsersRound size={14} style={{ color: group.color }} aria-hidden="true" />
                      </span>
                    ))}
                  </span>
                </Calendar.Cell>
              );
            }}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar>

      {friends.length > 0 && (
        <div className="flex gap-2 my-2 justify-between">
          <ToggleButton
            className="w-full"
            isSelected={freeDays}
            onChange={setFreeDays}
          >
            Свободные дни
          </ToggleButton>

          <ToggleButton
            className="w-full"
            isSelected={freeHours}
            onChange={setFreeHours}
          >
            Свободные часы
          </ToggleButton>
        </div>
      )}

      <Button
        size="lg"
        className="min-h-12 w-full shrink-0"
        onPress={() => onSelectDate(selectedDate.toString())}
      >
        + Добавить смену
      </Button>

      {chartDate && (
        <DayChart
          date={chartDate}
          entries={entries.filter((entry) => entry.shift.date === chartDate)}
          onDateChange={(date) => {
            const nextDate = parseDate(date);
            setChartDate(date);
            setSelectedDate(nextDate);
            setFocusedDate(nextDate);
          }}
          onClose={() => setChartDate(null)}
        />
      )}
    </I18nProvider>
  );
}
