import { create } from 'zustand';
import { User } from '../types';
import { getUser, setUser as saveUser, removeUser, setToken, removeToken } from '../utils/auth';

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: getUser(),
  isLoggedIn: !!getUser(),
  login: (user: User, token: string) => {
    setToken(token);
    saveUser(user);
    set({ user, isLoggedIn: true });
  },
  logout: () => {
    removeToken();
    removeUser();
    set({ user: null, isLoggedIn: false });
  },
  updateUser: (userData: Partial<User>) => {
    set((state) => {
      const newUser = state.user ? { ...state.user, ...userData } : null;
      if (newUser) saveUser(newUser);
      return { user: newUser };
    });
  },
}));
