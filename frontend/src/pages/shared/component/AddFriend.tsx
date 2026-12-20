import { useState } from "react";
import {
  Button,
  Modal,
  Typography,
  toast,
} from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { UserPlus } from "lucide-react";
import { z } from "zod";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { useSubscribeToFriend } from "@/shared/api/queries";
import FriendModal from "@/pages/schedule/components/FriendModal";
import FriendCodeForm from "./FriendCodeForm";
import {
  type FriendFormValues,
} from "@/pages/schedule/models/friend.schema";
import {
  useFriendsActions,
  useGetFriends,
} from "@/pages/schedule/store/friends.hooks";

const codeSchema = z.object({
  code: z.string().default("").refine(
    (value) => value.length === 0 || /^[A-HJKMNP-Z2-9]{6}$/.test(value),
    "Введите код из 6 символов",
  ),
});
const codeDefaults = codeSchema.parse({});
type CodeValues = z.infer<typeof codeSchema>;

export default function AddFriend() {
  const [isOpen, setIsOpen] = useState(false);
  const friends = useGetFriends();
  const { addFriend } = useFriendsActions();
  const subscribe = useSubscribeToFriend();
  const codeForm = useForm<z.input<typeof codeSchema>, unknown, CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: codeDefaults,
  });
  const ownerId = codeForm.formState.errors.code
    ? undefined
    : subscribe.data?.ownerId;
  const checking = subscribe.isPending;

  function close() {
    setIsOpen(false);
    codeForm.reset();
    subscribe.reset();
  }

  function checkCode({ code }: CodeValues) {
    if (!code) {
      codeForm.setError("code", { message: "Введите код из 6 символов" });
      return;
    }
    subscribe.mutate(code, {
      onSuccess: ({ ownerId }) => {
        if (friends.some((friend) => friend.id === ownerId)) {
          codeForm.setError("code", { message: "Этот друг уже добавлен" });
        }
      },
    });
  }

  function add(values: FriendFormValues) {
    if (!ownerId) return;
    addFriend({ id: ownerId, ...values });
    close();
    toast.success("Друг добавлен");
  }

  function handleCodeChange(code: string) {
    codeForm.clearErrors("code");
    subscribe.reset();
    if (code.length === 6) void codeForm.handleSubmit(checkCode)();
  }

  return (
    <BasicSurface>
      <div className="flex flex-col gap-4">
        <Typography weight="semibold">Добавить друга</Typography>
        <Button className="w-full" onPress={() => setIsOpen(true)}>
          <UserPlus />
          Добавить
        </Button>
      </div>
      <Modal
        isOpen={isOpen && !ownerId}
        onOpenChange={(open) => {
          if (!open && !checking) close();
        }}
      >
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog>
              <Modal.Header>
                <Modal.Heading className={ownerId ? undefined : "text-xl"}>
                  {ownerId ? "Добавить друга" : "Введите код друга"}
                </Modal.Heading>
              </Modal.Header>
              <FriendCodeForm
                control={codeForm.control}
                checking={checking}
                error={codeForm.formState.errors.code?.message}
                isError={subscribe.isError}
                onCodeChange={handleCodeChange}
                onClose={close}
                onSubmit={codeForm.handleSubmit(checkCode)}
              />
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
      {isOpen && ownerId && <FriendModal onClose={close} onSave={add} />}
    </BasicSurface>
  );
}
