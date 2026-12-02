import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@heroui/react";
import axios from "axios";
import {
  deleteMyShift,
  getFriendSchedules,
  getMyShifts,
  getSubscriptions,
  regenerateShareCode,
  registerDevice,
  saveMyShifts,
  subscribeToFriend,
  unsubscribeFromFriend,
} from "./api";
import type { ShiftInput } from "./api.dto";
import { getAvailableIntegrations, linkIntegration } from "@/pages/settings/models/integrations";

export const FRIEND_SCHEDULE_REFRESH_MS = 5 * 60_000;

export const useDeviceRegistration = () => useMutation({ mutationFn: registerDevice });

export const useAvailableIntegrations = (enabled: boolean) => useQuery({
  queryKey: ["local-integration-availability"],
  queryFn: getAvailableIntegrations,
  enabled,
});

export const useLinkIntegration = (
  onSuccess: (account: Awaited<ReturnType<typeof linkIntegration>>) => void,
) => useMutation({
  mutationFn: linkIntegration,
  onSuccess: (account) => {
    onSuccess(account);
    toast.success("Аккаунт подтверждён и привязан");
  },
  onError: () => toast.danger("Привязка не завершена. Попробуйте ещё раз."),
});

export const useMyShifts = (
  userId: string | undefined,
  from?: string,
  to?: string,
) => useQuery({
  queryKey: ["my-shifts", userId, from, to],
  queryFn: () => getMyShifts(from, to),
  enabled: !!userId,
  placeholderData: keepPreviousData,
});

export const useSubscriptions = (userId: string | undefined) => useQuery({
  queryKey: ["subscriptions", userId],
  queryFn: getSubscriptions,
  enabled: !!userId,
});

export const useFriendSchedules = (
  userId: string | undefined,
  from?: string,
  to?: string,
) => useQuery({
  queryKey: ["friend-shifts", userId, from, to],
  queryFn: () => getFriendSchedules(from, to),
  enabled: !!userId,
  placeholderData: keepPreviousData,
  refetchInterval: FRIEND_SCHEDULE_REFRESH_MS,
});

export const useRegenerateShareCode = () => useMutation({
  mutationFn: regenerateShareCode,
});

export const useSaveMyShifts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (shifts: ShiftInput[]) => saveMyShifts(shifts),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-shifts"] }),
  });
};

export const useDeleteMyShift = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMyShift,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-shifts"] }),
  });
};

export const useSubscribeToFriend = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: subscribeToFriend,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      void queryClient.invalidateQueries({ queryKey: ["friend-shifts"] });
    },
    onError: (error) => {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      toast.danger(status === 404 ? "Код не найден" : status === 400 ? "Нельзя добавить собственный график" : "Не удалось проверить код. Попробуйте ещё раз.");
    },
  });
};

export const useUnsubscribeFromFriend = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unsubscribeFromFriend,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      void queryClient.invalidateQueries({ queryKey: ["friend-shifts"] });
    },
  });
};
