import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { User } from "../lib/api";
import { cancelDailyReading } from "../lib/notifications";

interface AuthState {
  token: string | null;
  user: User | null;

  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      clearAuth: () => {
        cancelDailyReading().catch(console.error);
        set({ token: null, user: null });
      },
    }),
    {
      name: "asthrya-auth",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
