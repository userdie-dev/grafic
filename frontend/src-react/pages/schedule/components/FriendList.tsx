import { Button, Modal } from "@heroui/react";
import FriendItem from "./FriendItem";
import { useGetFriends } from "../store/friends.hooks";
import { useState } from "react";
import FriendDrawer from "./FriendDrawer";

export default function FriendList() {
  const friends = useGetFriends();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedFriend = friends.find((friend) => friend.id === selectedId);

  return (
    <Modal>
      <Button variant="secondary" size="lg" className="w-full  rounded-xl">
        Список друзей
      </Button>

      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading />
            </Modal.Header>

            <Modal.Body>
              <ul aria-label="Список друзей" className="flex flex-col gap-2">
                {friends.map((friend) => (
                  <FriendItem key={friend.id} friend={friend} onSelect={() => setSelectedId(friend.id)} />
                ))}
              </ul>
            </Modal.Body>

            <Modal.Footer />
            {selectedFriend && (
              <FriendDrawer friend={selectedFriend} onClose={() => setSelectedId(null)} />
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
