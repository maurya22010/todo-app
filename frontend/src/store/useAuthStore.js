import { create } from 'zustand';
import { authService } from '../services/authService';
import { setSessionExpiredHandler } from '../services/api';

// Non-sensitive flag only (never stores tokens) to avoid unnecessary /auth/me 401 calls for guests
const SESSION_HINT_KEY = 'taskflow_has_session';

const hasSessionHint = () => {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch (_err) {
    return false;
  }
};

const setSessionHint = (active) => {
  try {
    if (active) {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch (_err) {
    // Ignore storage errors
  }
};

let checkInFlight = false;

export const useAuthStore = create((set) => ({
  user: null,
  loading: hasSessionHint(),
  isAuthenticated: false,
  isAdmin: false,

  clearUser: () => {
    setSessionHint(false);
    set({ user: null, isAuthenticated: false, isAdmin: false, loading: false });
  },

  setUser: (user) => {
    set({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      loading: false,
    });
  },

  updateUser: (updatedUser) => {
    set({
      user: updatedUser,
      isAuthenticated: Boolean(updatedUser),
      isAdmin: updatedUser?.role === 'admin',
    });
  },

  checkAuth: async () => {
    if (checkInFlight) return;
    if (!hasSessionHint()) {
      set({ user: null, isAuthenticated: false, isAdmin: false, loading: false });
      return;
    }

    checkInFlight = true;
    try {
      const currentUser = await authService.getMe();
      setSessionHint(true);
      set({
        user: currentUser,
        isAuthenticated: true,
        isAdmin: currentUser?.role === 'admin',
        loading: false,
      });
    } catch (err) {
      if (err?.response?.status === 401) {
        try {
          const refreshedUser = await authService.refresh();
          setSessionHint(true);
          set({
            user: refreshedUser,
            isAuthenticated: true,
            isAdmin: refreshedUser?.role === 'admin',
            loading: false,
          });
          return;
        } catch (_refreshErr) {
          // Refresh expired too; clear session below
        }
      }
      setSessionHint(false);
      set({ user: null, isAuthenticated: false, isAdmin: false, loading: false });
    } finally {
      checkInFlight = false;
    }
  },

  login: async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setSessionHint(true);
    set({
      user: loggedInUser,
      isAuthenticated: true,
      isAdmin: loggedInUser?.role === 'admin',
      loading: false,
    });
    return loggedInUser;
  },

  register: async (payload) => authService.register(payload),

  googleLogin: async (credential) => {
    const googleUser = await authService.googleAuth(credential);
    setSessionHint(true);
    set({
      user: googleUser,
      isAuthenticated: true,
      isAdmin: googleUser?.role === 'admin',
      loading: false,
    });
    return googleUser;
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      setSessionHint(false);
      set({ user: null, isAuthenticated: false, isAdmin: false, loading: false });
    }
  },
}));

// Keep Axios interceptor synced with Zustand store on unrecoverable 401
setSessionExpiredHandler(() => {
  useAuthStore.getState().clearUser();
});
