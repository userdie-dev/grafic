import { Calendar } from "@heroui/react";
import { getLocalTimeZone, today, type DateValue } from "@internationalized/date";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";

export default function MonthCalendar() {
  const currentDate = today(getLocalTimeZone());
  const [focusedDate, setFocusedDate] = useState<DateValue>(currentDate);
  const isCurrentMonth = focusedDate.year === currentDate.year && focusedDate.month === currentDate.month;

  return (
    <I18nProvider locale="ru-RU">
      <Calendar
        aria-label="Календарь расписания"
        className="schedule-calendar"
        firstDayOfWeek="mon"
        focusedValue={focusedDate}
        onFocusChange={setFocusedDate}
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
            {(date) => (
              <Calendar.Cell date={date}>
                <span className="schedule-calendar__day">{date.day}</span>
              </Calendar.Cell>
            )}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar>
    </I18nProvider>
  );
}
