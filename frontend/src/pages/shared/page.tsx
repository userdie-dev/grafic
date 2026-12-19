import AddFriend from "./component/AddFriend";
import Shared from "./component/Shared";

export default function Page() {
  return (
    <main className="h-full overflow-y-auto">
      <div className="flex flex-col gap-4 pb-4">
        <Shared />

        <AddFriend />
      </div>
    </main>
  );
}
