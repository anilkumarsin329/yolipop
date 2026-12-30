import { create } from "zustand";

export type Panel = "cart" | "search" | "account" | "menu";

interface UIState {
  panel: Panel | null;
  quickView: string | null;
  open: (panel: Panel) => void;
  view: (slug: string) => void;
  close: () => void;
}

export const useUI = create<UIState>((set) => ({
  panel: null,
  quickView: null,
  open: (panel) => set({ panel, quickView: null }),
  view: (quickView) => set({ quickView, panel: null }),
  close: () => set({ panel: null, quickView: null }),
}));
