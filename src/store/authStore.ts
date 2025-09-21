import { create } from "zustand";

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  expiresAt: number | null;
  authenticate: (password: string) => Promise<boolean>;
  logout: () => void;
  checkTokenValidity: () => Promise<boolean>;
  isTokenExpired: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  isLoading: false,
  error: null,
  token: null,
  expiresAt: null,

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
        const expiresAt = Date.now() + data.expiresIn;

        // 세션 스토리지에 토큰 저장 (탭 닫으면 자동 삭제)
        sessionStorage.setItem('auth_token', data.token);
        sessionStorage.setItem('auth_expires_at', expiresAt.toString());

        set({
          isAuthenticated: true,
          isLoading: false,
          token: data.token,
          expiresAt
        });

        // 토큰 만료 타이머 설정
        setTimeout(() => {
          const state = get();
          if (state.isAuthenticated) {
            state.logout();
          }
        }, data.expiresIn);

        return true;
      } else {
        set({
          isAuthenticated: false,
          isLoading: false,
          error: data.message || '인증에 실패했습니다.'
        });
        return false;
      }
    } catch {
      set({
        isAuthenticated: false,
        isLoading: false,
        error: '네트워크 오류가 발생했습니다.'
      });
      return false;
    }
  },

  checkTokenValidity: async () => {
    const { token } = get();
    if (!token) return false;

    try {
      const response = await fetch('/api/auth', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!data.valid) {
        get().logout();
        return false;
      }

      return true;
    } catch {
      get().logout();
      return false;
    }
  },

  isTokenExpired: () => {
    const { expiresAt } = get();
    if (!expiresAt) return true;
    return Date.now() >= expiresAt;
  },

  logout: () => {
    // 세션 스토리지에서 토큰 제거
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_expires_at');

    set({
      isAuthenticated: false,
      error: null,
      token: null,
      expiresAt: null
    });
  },
}));

// 페이지 로드 시 세션 복원 (토큰 유효성 검사 포함)
if (typeof window !== 'undefined') {
  const token = sessionStorage.getItem('auth_token');
  const expiresAt = sessionStorage.getItem('auth_expires_at');

  if (token && expiresAt) {
    const expiresAtNum = parseInt(expiresAt);

    if (Date.now() < expiresAtNum) {
      // 토큰이 아직 유효한 경우에만 복원
      useAuthStore.setState({
        isAuthenticated: true,
        token,
        expiresAt: expiresAtNum
      });

      // 남은 시간 후 자동 로그아웃
      setTimeout(() => {
        const state = useAuthStore.getState();
        if (state.isAuthenticated) {
          state.logout();
        }
      }, expiresAtNum - Date.now());

      // 서버에서 토큰 유효성 재검사
      useAuthStore.getState().checkTokenValidity();
    } else {
      // 만료된 토큰 정리
      sessionStorage.removeItem('auth_token');
      sessionStorage.removeItem('auth_expires_at');
    }
  }
}
