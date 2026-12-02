import { create } from "zustand";
import { persist } from "zustand/middleware";
import { linkedAccountSchema } from "../../models/integration.schema";
import type { IntegrationsState, IntegrationsStore } from "./types";

export const useIntegrationsStore = create<IntegrationsStore>()(
  persist(
    (set, get) => ({
      accounts: {},

      actions: {
        link: (value) => {
          const account = linkedAccountSchema.parse(value);
          set({ accounts: { ...get().accounts, [account.platform]: account } });
        },

        unlink: (platform) => {
          const accounts = { ...get().accounts };
          delete accounts[platform];

          set({ accounts });
        },
      },
    }),
    {
      name: "integrations-store",
      partialize: (state) => ({ accounts: state.accounts }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        accounts:
          (persistedState as Partial<IntegrationsState> | undefined)?.accounts ??
          currentState.accounts,
      }),
    },
  ),
);
