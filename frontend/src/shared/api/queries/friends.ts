import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import axios from "axios";
import { getFriendSchedules, getSubscriptions, getShareCode, regenerateShareCode, subscribeToFriend, unsubscribeFromFriend } from "../api";
import { useSession } from "./session";
import { useGetDevice } from "@/app/store/device.hooks";
import { useCachedFriendSchedules } from "@/pages/schedule/store/calendar-cache/calendar-cache.hooks";
import { useCalendarCacheStore } from "@/pages/schedule/store/calendar-cache/calendar-cache.store";

export const FRIEND_SCHEDULE_REFRESH_MS = 5 * 60_000;

export const useSubscriptions = () => {
  const session = useSession();
  return useQuery({
    queryKey: ["subscriptions", session],
    queryFn: getSubscriptions,
    enabled: !!session,
  });
};

export const useFriendSchedules = (from?: string, to?: string) => {
  const session = useSession();
  const userId = useGetDevice()?.userId;
  const cached = useCachedFriendSchedules();
  return useQuery({
    queryKey: ["friend-shifts", session, from, to],
    queryFn: async () => {
      const data = await getFriendSchedules(from, to);
      if (userId) useCalendarCacheStore.getState().actions.setFriendSchedules({ userId, from, to, data });
      return data;
    },
    enabled: !!session,
    placeholderData: (data, previous) =>
      (previous?.queryKey[1] === session ? keepPreviousData(data) : undefined) ??
      (userId && cached?.userId === userId && cached.from === from && cached.to === to ? cached.data : undefined),
    refetchInterval: FRIEND_SCHEDULE_REFRESH_MS,
  });
};

export const useShareCode = () => {
  const session = useSession();
  return useQuery({
    queryKey: ["share-code", session],
    queryFn: getShareCode,
    enabled: !!session,
  });
};

export const useRegenerateShareCode = () => {
  const client = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: regenerateShareCode,
    onSuccess: async (code) => {
      await client.cancelQueries({ queryKey: ["share-code", session] });
      client.setQueryData(["share-code", session], code);
    },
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
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      toast.danger(
        status === 404
          ? "Код не найден"
          : status === 400
            ? "Нельзя добавить собственный график"
            : "Не удалось проверить код. Попробуйте ещё раз.",
      );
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
