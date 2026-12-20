import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteMyShift, deleteMySchedule, getMyShifts, getMySchedules, moveMySchedule, saveMyShiftSeries, saveMyShifts } from "../api";
import type { ShiftInput, ShiftSeriesInput } from "../api.dto";
import { useSession } from "./session";
import { useGetDevice } from "@/app/store/device.hooks";
import { useCachedMyShifts } from "@/pages/schedule/store/calendar-cache/calendar-cache.hooks";
import { useCalendarCacheStore } from "@/pages/schedule/store/calendar-cache/calendar-cache.store";

export const useMyShifts = (from?: string, to?: string) => {
  const session = useSession();
  const userId = useGetDevice()?.userId;
  const cached = useCachedMyShifts();
  return useQuery({
    queryKey: ["my-shifts", session, from, to],
    queryFn: async () => {
      const data = await getMyShifts(from, to);
      if (userId) useCalendarCacheStore.getState().actions.setMyShifts({ userId, from, to, data });
      return data;
    },
    enabled: !!session,
    placeholderData: (data, previous) =>
      (previous?.queryKey[1] === session ? keepPreviousData(data) : undefined) ??
      (userId && cached?.userId === userId && cached.from === from && cached.to === to ? cached.data : undefined),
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

