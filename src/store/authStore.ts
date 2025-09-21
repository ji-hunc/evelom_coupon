import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  authenticate: (password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      isLoading: false,
      error: null,
      authenticate: async (password: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch('/api/auth', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ password }),
          });

          const data = await response.json();

          if (data.success) {
            set({ isAuthenticated: true, isLoading: false });
            return true;
          } else {
            set({
              isAuthenticated: false,
              isLoading: false,
              error: data.message || '인증에 실패했습니다.'
            });
            return false;
          }
        } catch (error) {
          set({
            isAuthenticated: false,
            isLoading: false,
            error: '네트워크 오류가 발생했습니다.'
          });
          return false;
        }
      },
      logout: () => set({ isAuthenticated: false, error: null }),
    }),
    {
      name: "auth-storage",
    }
  )
);
