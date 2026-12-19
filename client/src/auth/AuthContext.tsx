
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { ApiError, apiRequest, type ApiResponse } from '../lib/api'

export type AuthUser = {
  id: string
  fullName: string
  email: string
  role: 'participant' | 'admin'
  status: 'pending' | 'active' | 'suspended'
  emailVerifiedAt: string | null
}

type AuthContextType = {
  user: AuthUser | null
  loading: boolean
  isAuthenticated: boolean
  authError: string | null
  login: (email: string, password: string) => Promise<void>
  register: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<ApiResponse<{ user: AuthUser }>>
  verifyEmail: (token: string) => Promise<ApiResponse<{ user: AuthUser }>>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // Restore the existing session when the application starts.
  const refreshUser = useCallback(async () => {
    setLoading(true)
    setAuthError(null)

    try {
      const response = await apiRequest<{ user: AuthUser }>('/api/auth/me')

      setUser(response.data?.user ?? null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null)
      } else {
        throw error
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser().catch((error: unknown) => {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to check authentication.',
      )
    })
  }, [refreshUser])

  // Login
  const login = async (email: string, password: string) => {
    const response = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    setUser(response.data?.user ?? null)
    setAuthError(null)
  }

  // Registration
  const register = async (
    fullName: string,
    email: string,
    password: string,
  ) => {
    return apiRequest<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    })
  }

  // Email verification
  const verifyEmail = async (token: string) => {
    return apiRequest<{ user: AuthUser }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
  }

  // Logout
  const logout = async () => {
    await apiRequest<null>('/api/auth/logout', {
      method: 'POST',
    })

    setUser(null)
    setAuthError(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: user !== null,
        authError,
        login,
        register,
        verifyEmail,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook for accessing authentication.
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }

  return context
}
