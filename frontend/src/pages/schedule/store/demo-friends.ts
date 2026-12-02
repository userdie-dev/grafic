import { eachDayOfInterval, format, getDay, parseISO } from "date-fns";
import type { Shift } from "@/shared/api/api.dto";
import type { Friend } from "./types";

// Demo profiles are only added in development. Their links lead to example pages.
export const demoFriends: Friend[] = [
  {
    id: "mock-anna", name: "Анна", color: "#D946EF",
    socialLinks: [
      { id: "anna-telegram", platform: "telegram", url: "https://example.com/telegram/anna" },
      { id: "anna-vk", platform: "vk", url: "https://example.com/vk/anna" },
    ],
  },
  {
    id: "mock-igor", name: "Игорь", color: "#3B82F6",
    socialLinks: [
      { id: "igor-discord", platform: "discord", url: "https://example.com/discord/igor" },
      { id: "igor-steam", platform: "steam", url: "https://example.com/steam/igor" },
    ],
  },
  {
    id: "mock-maria", name: "Мария", color: "#10B981",
    socialLinks: [
      { id: "maria-telegram", platform: "telegram", url: "https://example.com/telegram/maria" },
      { id: "maria-whatsapp", platform: "whatsapp", url: "https://example.com/whatsapp/maria" },
    ],
  },
  {
    id: "mock-sergey", name: "Сергей", color: "#F43F5E",
    socialLinks: [
      { id: "sergey-vk", platform: "vk", url: "https://example.com/vk/sergey" },
      { id: "sergey-steam", platform: "steam", url: "https://example.com/steam/sergey" },
    ],
  },
];

export const isDemoFriend = (id: string) =>
  import.meta.env.DEV && demoFriends.some((friend) => friend.id === id);

const demoSchedules: Record<string, Partial<Record<number, [string, string]>>> = {
  "mock-anna": { 1: ["09:00", "18:00"], 2: ["09:00", "18:00"], 4: ["09:00", "18:00"], 5: ["09:00", "14:00"] },
  "mock-igor": { 1: ["08:00", "20:00"], 3: ["08:00", "20:00"], 5: ["20:00", "08:00"], 6: ["10:00", "16:00"] },
  "mock-maria": { 0: ["12:00", "18:00"], 2: ["14:00", "22:00"], 3: ["14:00", "22:00"], 5: ["14:00", "22:00"] },
  "mock-sergey": { 1: ["22:00", "06:00"], 2: ["22:00", "06:00"], 3: ["22:00", "06:00"], 4: ["22:00", "06:00"] },
};

export function demoFriendShifts(id: string, from: string, to: string): Shift[] {
  if (!isDemoFriend(id)) return [];
  return eachDayOfInterval({ start: parseISO(from), end: parseISO(to) }).flatMap((day) => {
    const times = demoSchedules[id]?.[getDay(day)];
    if (!times) return [];
    const date = format(day, "yyyy-MM-dd");
    return [{ id: `${id}:${date}`, userId: id, date, start: times[0], end: times[1], note: null }];
  });
}
