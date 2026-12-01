import { create } from "zustand";
import { Preset, PresetsStore } from "./types";
import { persist } from "zustand/middleware";

export const usePresetsStore = create<PresetsStore>()(
  persist(
    (set, get) => ({
      presets: [],

      actions: {
        addPreset: (data: Omit<Preset, "id">) => {
          const newPreset = { ...data, id: crypto.randomUUID() };

          set({ presets: [...get().presets, newPreset] });
        },

        editPreset: (data: Preset) =>
          set({
            presets: get().presets.map((preset) =>
              preset.id === data.id
                ? {
                    ...data,
                  }
                : preset,
            ),
          }),

        deletePreset: (id) =>
          set({
            presets: get().presets.filter((el) => el.id !== id),
          }),

        getPresetById: (id) => {
          const preset = get().presets.find((preset) => preset.id === id);

          if (!preset) {
            throw new Error("Пресет не найден");
          }

          return preset;
        },
      },
    }),
    {
      name: "presets-store",
      partialize: (state) => ({ presets: state.presets }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        presets:
          (persistedState as { presets?: Preset[] } | undefined)?.presets ??
          currentState.presets,
      }),
    },
  ),
);
