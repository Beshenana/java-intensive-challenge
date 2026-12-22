
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { ApiError, apiRequest, type ApiResponse } from '../lib/api'

// Authenticated user information
export type AuthUser = {
  id: string
  fullName: string
  email: string
  role: 'participant' | 'admin'
  status: 'pending' | 'active' | 'suspended'
  emailVerifiedAt: string | null
}

// Authentication context type
type AuthContextType = {
  user: AuthUser | null
  loading: boolean
  isAuthenticated: boolean
  authError: string | null

  login: (email: string, password: string) => Promise<AuthUser>

  register: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<ApiResponse<{ user: AuthUser }>>

  verifyEmail: (token: string) => Promise<ApiResponse<{ user: AuthUser }>>

  updateProfile: (fullName: string) => Promise<AuthUser>

  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

// Create authentication context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Authentication provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // Restore existing session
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

  // Check authentication when application starts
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
  const login = async (
    email: string,
    password: string,
  ): Promise<AuthUser> => {
    const response = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    const authenticatedUser = response.data?.user

    if (!authenticatedUser) {
      throw new Error('Login succeeded but no user information was returned.')
    }

    setUser(authenticatedUser)
    setAuthError(null)

    return authenticatedUser
  }

  // Register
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

  // Verify email
  const verifyEmail = async (token: string) => {
    return apiRequest<{ user: AuthUser }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
  }

  // Update authenticated user's profile
  const updateProfile = async (fullName: string): Promise<AuthUser> => {
    const response = await apiRequest<{ user: AuthUser }>(
      '/api/auth/profile',
      {
        method: 'PATCH',
        body: JSON.stringify({ fullName }),
      },
    )

    const updatedUser = response.data?.user

    if (!updatedUser) {
      throw new Error('Profile update failed. No user information returned.')
    }

    setUser(updatedUser)
    setAuthError(null)

    return updatedUser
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
        updateProfile,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }

  return context
}
