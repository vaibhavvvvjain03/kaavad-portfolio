import { create } from "zustand";
import { setSoundEnabled, unlockSound } from "@/lib/sound";

export type SceneState = "closed" | "opening" | "open" | "popup";

export interface KaavadStore {
  state: SceneState;
  setState: (state: SceneState) => void;
  soundEnabled: boolean;
  hasInteracted: boolean;
  toggleSound: () => void;
  unlockAudio: () => void;
  reducedMotion: boolean;
  setReducedMotion: (reducedMotion: boolean) => void;
  doorProgress: number;
  setDoorProgress: (progress: number) => void;
  openDoors: () => void;
  closeDoors: () => void;
  isClosing: boolean;
  setIsClosing: (isClosing: boolean) => void;
  triggerOpenRequest: number;
  requestOpen: () => void;
  triggerCloseRequest: number;
  requestClose: () => void;
}

function clampUnit(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export const useKaavadStore = create<KaavadStore>((set, get) => ({
  state: "closed",
  setState: (state) => set({ state }),
  soundEnabled: false,
  hasInteracted: false,
  toggleSound: () => {
    const next = !get().soundEnabled;
    if (next) {
      unlockSound();
    }
    setSoundEnabled(next);
    set({ soundEnabled: next, hasInteracted: true });
  },
  unlockAudio: () => {
    unlockSound();
    set({ hasInteracted: true });
  },
  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  doorProgress: 0,
  setDoorProgress: (progress) => set({ doorProgress: clampUnit(progress) }),
  openDoors: () => set({ state: "opening", isClosing: false }),
  closeDoors: () => set({ state: "closed", isClosing: false, doorProgress: 0 }),
  isClosing: false,
  setIsClosing: (isClosing) => set({ isClosing }),
  triggerOpenRequest: 0,
  requestOpen: () =>
    set((prev) => ({
      triggerOpenRequest: prev.triggerOpenRequest + 1,
    })),
  triggerCloseRequest: 0,
  requestClose: () =>
    set((prev) => ({
      triggerCloseRequest: prev.triggerCloseRequest + 1,
    })),
}));
