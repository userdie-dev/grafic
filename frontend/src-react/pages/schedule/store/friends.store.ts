import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Friend, FriendsStore } from "./types";
import { demoFriends } from "./demo-friends";

export const useFriendsStore = create<FriendsStore>()(
  persist(
    (set, get) => ({
      friends: import.meta.env.DEV ? demoFriends : [],

      actions: {
        addFriend: (friend) => set({ friends: [...get().friends, friend] }),

        editFriend: (friend) =>
          set({
            friends: get().friends.map((item) =>
              item.id === friend.id ? friend : item,
            ),
          }),

        deleteFriend: (id) =>
          set({ friends: get().friends.filter((friend) => friend.id !== id) }),

        getFriendById: (id) => {
          const friend = get().friends.find((item) => item.id === id);

          if (!friend) {
            throw new Error("Друг не найден");
          }

          return friend;
        },
      },
    }),
    {
      name: "friends-store",
      partialize: (state) => ({ friends: state.friends, demoInitialized: import.meta.env.DEV }),
      merge: (persistedState, currentState) => {
        const saved = persistedState as { friends?: Friend[]; demoInitialized?: boolean } | undefined;
        const savedFriends = saved?.friends ?? [];
        const demoIds = new Set(demoFriends.map((friend) => friend.id));
        return {
          ...currentState,
          friends: import.meta.env.DEV
            ? saved?.demoInitialized
              ? savedFriends
              : [...savedFriends, ...demoFriends.filter((friend) => !savedFriends.some((item) => item.id === friend.id))]
            : savedFriends.filter((friend) => !demoIds.has(friend.id)),
        };
      },
    },
  ),
);
