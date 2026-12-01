import { useState } from "react";
import FriendList from "./components/FriendList";
import MonthCalendar from "./components/MonthCalendar";
import ShiftModal from "./components/ShiftModal";
import "./schedule.css";

export default function Page() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  return (
    <main className="flex h-full flex-col gap-4 overflow-y-auto">
      <MonthCalendar onSelectDate={setSelectedDate} />

      <FriendList />

      {selectedDate && (
        <ShiftModal date={selectedDate} onClose={() => setSelectedDate(null)} />
      )}
    </main>
  );
}
