import FriendList from "./components/FriendList";
import MonthCalendar from "./components/MonthCalendar";
import "./schedule.css";

export default function Page() {
  return (
    <main className="flex h-full flex-col gap-4 overflow-y-auto">
      <MonthCalendar />

      <FriendList />
    </main>
  );
}
