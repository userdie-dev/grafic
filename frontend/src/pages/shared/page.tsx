import AddFriend from "./component/AddFriend";
import Shared from "./component/Shared";

export default function Page() {
  return (
    <main className="h-full overflow-y-auto">
      <div className="flex flex-col gap-4 pb-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-5">
        <Shared />

        <AddFriend />
      </div>
    </main>
  );
}
