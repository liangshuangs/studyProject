import { writable } from 'svelte/store';

export interface User {
  id: number;
  email: string;
  username: string;
}

function createAuthStore() {
  const { subscribe, set } = writable<User | null>(null);

  return {
    subscribe,
    setUser: (user: User | null) => set(user),
    logout: () => {
      set(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
    },
  };
}

export const authStore = createAuthStore();
