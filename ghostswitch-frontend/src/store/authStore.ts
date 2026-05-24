import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User { id: number; username: string; email: string; role: string }

interface AuthState {
  user:        User | null
  accessToken: string | null
  isAuth:      boolean
  setAuth:     (user: User, token: string) => void
  logout:      () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:        null,
      accessToken: null,
      isAuth:      false,
      setAuth: (user, accessToken) => set({ user, accessToken, isAuth: true }),
      logout: () => set({ user: null, accessToken: null, isAuth: false }),
    }),
    { name: 'gs-auth' }
  )
)
