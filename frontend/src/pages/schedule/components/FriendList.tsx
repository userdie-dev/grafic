import { Button, Modal, toast } from "@heroui/react";
import { addDays, format } from "date-fns";
import { X } from "lucide-react";
import { useFriendSchedules, useSubscriptions, useUnsubscribeFromFriend } from "@/shared/api/queries";
import FriendItem from "./FriendItem";
import { useFriendsActions, useGetFriends } from "../store/friends.hooks";
import { useState } from "react";
import FriendModal from "./FriendModal";
import { demoFriendShifts, isDemoFriend } from "../store/demo-friends";
import { toSocialLinks } from "../models/social-platform";

export default function FriendList() {
  const friends = useGetFriends();
  const today = new Date();
  const schedules = useFriendSchedules(format(today, "yyyy-MM-dd"), format(addDays(today, 29), "yyyy-MM-dd"));
  const { editFriend, deleteFriend } = useFriendsActions();
  const subscriptions = useSubscriptions();
  const remove = useUnsubscribeFromFriend();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const withSocialLinks = (friend: typeof friends[number]) => {
    if (isDemoFriend(friend.id)) return friend;
    const links = schedules.data?.find((item) => item.ownerId === friend.id)?.socialLinks;
    return links ? { ...friend, socialLinks: toSocialLinks(links) } : friend;
  };
  const selected = friends.find((friend) => friend.id === selectedId);
  const selectedFriend = selected && withSocialLinks(selected);

  async function removeFriend(ownerId: string) {
    if (isDemoFriend(ownerId)) {
      deleteFriend(ownerId);
      setSelectedId(null);
      toast.success("Друг удалён");
      return;
    }
    setIsDeleting(true);
    const result = await subscriptions.refetch();
    if (result.isError) {
      setIsDeleting(false);
      toast.danger("Не удалось удалить друга. Попробуйте ещё раз.");
      return;
    }
    const subscription = result.data?.find((item) => item.ownerId === ownerId);
    const finish = () => {
      setIsDeleting(false);
      deleteFriend(ownerId);
      setSelectedId(null);
      toast.success("Друг удалён");
    };
    if (!subscription) {
      finish();
      return;
    }
    remove.mutate(subscription.id, {
      onSuccess: finish,
      onError: () => {
        setIsDeleting(false);
        toast.danger("Не удалось удалить друга. Попробуйте ещё раз.");
      },
    });
  }

  if (!friends.length) return null;

  return (
    <Modal>
      <Button variant="secondary" size="lg" className="min-h-12 w-full shrink-0 rounded-xl">
        Список друзей
      </Button>

      <Modal.Backdrop>
        <Modal.Container size="lg" placement="center">
          <Modal.Dialog>
            <Modal.CloseTrigger className="!size-10" aria-label="Закрыть список друзей"><X size={24} /></Modal.CloseTrigger>
            <Modal.Header>
              <Modal.Heading>Список друзей</Modal.Heading>
            </Modal.Header>

            <Modal.Body className="pt-6">
              <ul aria-label="Список друзей" className="flex flex-col gap-2">
                {friends.map((friend) => (
                  <FriendItem
                    key={friend.id}
                    friend={withSocialLinks(friend)}
                    shifts={isDemoFriend(friend.id)
                      ? demoFriendShifts(friend.id, format(today, "yyyy-MM-dd"), format(addDays(today, 29), "yyyy-MM-dd"))
                      : schedules.data?.find((item) => item.ownerId === friend.id)?.shifts}
                    isLoading={!isDemoFriend(friend.id) && schedules.isLoading}
                    isError={!isDemoFriend(friend.id) && schedules.isError}
                    onSelect={() => setSelectedId(friend.id)}
                  />
                ))}
              </ul>
            </Modal.Body>

            <Modal.Footer />
            {selectedFriend && (
              <FriendModal friend={selectedFriend} isDeleting={isDeleting} onDelete={() => void removeFriend(selectedFriend.id)} onClose={() => setSelectedId(null)} onSave={(values) => {
                editFriend({ ...selectedFriend, ...values });
                setSelectedId(null);
              }} />
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
