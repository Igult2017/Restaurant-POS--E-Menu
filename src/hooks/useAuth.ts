import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';

export function useAuth() {
  const { user, isAuthenticated, setAuth, logout: storeLogout } = useAuthStore();

  const handleLogin = async (email: string, password: string) => {
    const data = await api.login(email, password);
    if (data.user) {
      setAuth(data.user);
    }
    return data;
  };

  const handleRegister = async (data: {
    email: string;
    password: string;
    name: string;
    role?: string;
  }) => {
    const result = await api.register(data);
    if (result.user) {
      setAuth(result.user);
    }
    return result;
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout errors
    }
    storeLogout();
    window.location.href = '/login';
  };

  const handleGetMe = async () => {
    const data = await api.getMe();
    setAuth(data);
    return data;
  };

  return {
    user,
    isAuthenticated,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    getMe: handleGetMe,
  };
}
