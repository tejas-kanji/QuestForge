"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Quest } from "@/lib/data/quests/types";

type QuestsFields = {
  quests: Quest[];
  activeQuest: Quest | null;
  error: string | null;
  isLoading: boolean;
};

type QuestsActions = {
  setQuests: (quests: Quest[]) => void;
  setActiveQuest: (quest: Quest) => void;
  setError: (error: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  reset: () => void;
};

type QuestsState = QuestsFields & QuestsActions;

const initialFields: QuestsFields = {
  quests: [],
  activeQuest: null,
  error: null,
  isLoading: false,
};

export const useQuestsStore = create<QuestsState>()(
  immer((set, get) => ({
    ...initialFields,
    setQuests: (quests) =>
      set((state) => {
        state.quests = quests;
        if (state.activeQuest) {
          const refreshed = quests.find((q) => q.id === state.activeQuest?.id);
          state.activeQuest = refreshed ?? null;
        }
      }),
    setActiveQuest: (quest) => {
      if (get().activeQuest?.id === quest.id) return;
      set((state) => {
        state.activeQuest = quest;
      });
    },
    setError: (error) =>
      set((state) => {
        state.error = error;
      }),
    setLoading: (isLoading) =>
      set((state) => {
        state.isLoading = isLoading;
      }),
    reset: () =>
      set((state) => {
        state.quests = initialFields.quests;
        state.activeQuest = initialFields.activeQuest;
        state.error = initialFields.error;
        state.isLoading = initialFields.isLoading;
      }),
  })),
);
