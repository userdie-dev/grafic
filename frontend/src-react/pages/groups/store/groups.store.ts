import { create } from "zustand";
import { Group, GroupsStore } from "./types";
import { persist } from "zustand/middleware";

export const useGroupsStore = create<GroupsStore>()(
  persist(
    (set, get) => ({
      groups: [],

      actions: {
        addGroup: (data: Pick<Group, "title" | "color">) => {
          const newGroup = { ...data, users: [], id: crypto.randomUUID() };

          set({ groups: [...get().groups, newGroup] });
        },

        editGroup: (data: Group) =>
          set({
            groups: get().groups.map((group) =>
              group.id === data.id
                ? {
                    ...data,
                  }
                : group,
            ),
          }),

        deleteGroup: (id) =>
          set({
            groups: get().groups.filter((el) => el.id !== id),
          }),

        getGroupById: (id) => {
          const group = get().groups.find((group) => group.id === id);

          if (!group) {
            throw new Error("Группа не найдена");
          }

          return group;
        },
      },
    }),
    {
      name: "groups-store",
      partialize: (state) => ({ groups: state.groups }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        groups:
          (persistedState as { groups?: Group[] } | undefined)?.groups ??
          currentState.groups,
      }),
    },
  ),
);
