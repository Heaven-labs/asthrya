// Temporary store that collects data across the 3 onboarding screens.
// Cleared after submission.
import { create } from "zustand";

interface OnboardingState {
  birthDate: string;   // "YYYY-MM-DD"
  birthTime: string;   // "HH:MM" or ""
  birthPlace: string;

  setBirthDate: (date: string) => void;
  setBirthTime: (time: string) => void;
  setBirthPlace: (place: string) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  birthDate: "",
  birthTime: "",
  birthPlace: "",

  setBirthDate: (date) => set({ birthDate: date }),
  setBirthTime: (time) => set({ birthTime: time }),
  setBirthPlace: (place) => set({ birthPlace: place }),
  reset: () => set({ birthDate: "", birthTime: "", birthPlace: "" }),
}));
