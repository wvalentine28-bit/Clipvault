import { create } from 'zustand';

interface UiState {
  commandPaletteOpen: boolean;
  sidebarCollapsed: boolean;
  focusModeActive: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  toggleSidebar: () => void;
  setFocusModeActive: (active: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  commandPaletteOpen: false,
  sidebarCollapsed: false,
  focusModeActive: false,

  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  toggleCommandPalette: () => set({ commandPaletteOpen: !get().commandPaletteOpen }),
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
  setFocusModeActive: (active) => set({ focusModeActive: active }),
}));
