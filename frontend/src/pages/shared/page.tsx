import AddFriend from "./component/AddFriend";
import Shared from "./component/Shared";

export default function Page() {
  return (
    <main className="h-full flex flex-col gap-4">
      <Shared />

      <AddFriend />
    </main>
  );
}
