import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@heroui/react";
import axios from "axios";
import {
  linkDeviceForPlatform,
  registerDeviceForPlatform,
} from "@/app/adapters/device.adapter";
import {
  createDeviceLinkCode,
  deleteMyShift,
  deleteMySchedule,
  getFriendSchedules,
  getMyShifts,
  getMySchedules,
  getShareCode,
  getSubscriptions,
  moveMySchedule,
  regenerateShareCode,
  saveMyShiftSeries,
  saveMyShifts,
  subscribeToFriend,
  unsubscribeFromFriend,
  getSocialLinks,
  saveSocialLinks,
} from "./api";
import type { ShiftInput, ShiftSeriesInput, SocialLinks } from "./api.dto";
import { useIntegrationsStore } from "@/pages/settings/store/integrations/integrations.store";
import {
  getAvailableIntegrations,
  linkIntegration,
} from "@/pages/settings/models/integrations";
import { useGetDevice } from "@/app/store/device.hooks";

// Separate caches by credential without exposing tokens in query keys.
const sessions = new Map<string, number>();
const useSession = () => {
  const token = useGetDevice()?.token;
  if (!token) return undefined;
  if (!sessions.has(token)) sessions.set(token, sessions.size + 1);
  return sessions.get(token);
};

export const FRIEND_SCHEDULE_REFRESH_MS = 5 * 60_000;

export const useDeviceRegistration = () =>
  useMutation({
    mutationFn: () => registerDeviceForPlatform(),
    gcTime: 0,
    networkMode: "always",
  });

export const useDeviceLinkCode = () =>
  useMutation({
    mutationFn: createDeviceLinkCode,
    gcTime: 0,
    networkMode: "always",
  });

export const useLinkDevice = () =>
  useMutation({
    mutationFn: linkDeviceForPlatform,
    gcTime: 0,
    networkMode: "always",
  });

export const useSocialLinks = () => {
  const session = useSession();
  return useQuery({
    queryKey: ["social-links", session],
    enabled: !!session,
    queryFn: async () => {
      const links = await getSocialLinks();
      if (links !== null) return links;
      const accounts = useIntegrationsStore.getState().accounts;
      const legacy = Object.fromEntries(
        Object.entries(accounts).map(([platform, account]) => [
          platform,
          account.accountId,
        ]),
      ) as SocialLinks;
      return saveSocialLinks(legacy);
    },
  });
};

export const useSaveSocialLinks = () => {
  const client = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: saveSocialLinks,
    onSuccess: (links) => client.setQueryData(["social-links", session], links),
    onError: () =>
      toast.danger("Не удалось сохранить социальные сети. Попробуйте ещё раз."),
  });
};

export const useAvailableIntegrations = (enabled: boolean) =>
  useQuery({
    queryKey: ["local-integration-availability"],
    queryFn: getAvailableIntegrations,
    enabled,
  });

export const useLinkIntegration = (
  onSuccess: (account: Awaited<ReturnType<typeof linkIntegration>>) => void,
) =>
  useMutation({
    mutationFn: linkIntegration,
    onSuccess: (account) => {
      onSuccess(account);
      toast.success("Аккаунт подтверждён и привязан");
    },
    onError: () => toast.danger("Привязка не завершена. Попробуйте ещё раз."),
  });

export const useMyShifts = (from?: string, to?: string) => {
  const session = useSession();
  return useQuery({
    queryKey: ["my-shifts", session, from, to],
    queryFn: () => getMyShifts(from, to),
    enabled: !!session,
    placeholderData: (data, previous) =>
      previous?.queryKey[1] === session ? keepPreviousData(data) : undefined,
  });
};

export const useMySchedules = () => {
  const session = useSession();
  return useQuery({
    queryKey: ["my-schedules", session],
    queryFn: getMySchedules,
    enabled: !!session,
  });
};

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
  return useQuery({
    queryKey: ["friend-shifts", session, from, to],
    queryFn: () => getFriendSchedules(from, to),
    enabled: !!session,
    placeholderData: (data, previous) =>
      previous?.queryKey[1] === session ? keepPreviousData(data) : undefined,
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

export const useSaveMyShifts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ShiftInput[] | ShiftSeriesInput) => {
      if (Array.isArray(input)) await saveMyShifts(input);
      else await saveMyShiftSeries(input);
    },
    onSuccess: () => invalidateMySchedules(queryClient),
  });
};

export const useDeleteMyShift = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMyShift,
    onSuccess: () => invalidateMySchedules(queryClient),
  });
};

export const useDeleteMySchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMySchedule,
    onSuccess: () => invalidateMySchedules(queryClient),
  });
};

export const useMoveMySchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: moveMySchedule,
    onSuccess: () => invalidateMySchedules(queryClient),
  });
};

function invalidateMySchedules(client: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ["my-shifts"] }),
    client.invalidateQueries({ queryKey: ["my-schedules"] }),
  ]);
}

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
