"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import {
  clearAuthToken,
  getAuthToken,
  getCurrentUser,
  revokeToken,
  saveAuthToken,
  updateCurrentProfile,
  updateCurrentUsername,
  AuthRequestError,
  type AuthenticatedUser,
} from "@/lib/auth"

interface AuthContextValue {
  user: AuthenticatedUser | null
  loading: boolean
  setSession: (token: string, user: AuthenticatedUser) => void
  updateUsername: (username: string) => Promise<AuthenticatedUser>
  updateProfile: (profile: {
    display_name: string
    avatar: string
    bio: string
    location: string
    website: string
    activity_visibility: "public" | "hidden"
  }) => Promise<AuthenticatedUser>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setLoading(false)
      return
    }

    let active = true
    getCurrentUser(token)
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error: unknown) => {
        if (active && error instanceof AuthRequestError && error.status === 401) clearAuthToken()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const setSession = useCallback((token: string, authenticatedUser: AuthenticatedUser) => {
    saveAuthToken(token)
    setUser(authenticatedUser)
  }, [])

  const updateUsername = useCallback(async (username: string) => {
    const updatedUser = await updateCurrentUsername(username)
    setUser(updatedUser)
    return updatedUser
  }, [])

  const updateProfile = useCallback(async (profile: {
    display_name: string
    avatar: string
    bio: string
    location: string
    website: string
    activity_visibility: "public" | "hidden"
  }) => {
    const updatedUser = await updateCurrentProfile(profile)
    setUser(updatedUser)
    return updatedUser
  }, [])

  const signOut = useCallback(async () => {
    const token = getAuthToken()
    clearAuthToken()
    setUser(null)
    if (token) await revokeToken(token)
  }, [])

  const value = useMemo(
    () => ({ user, loading, setSession, updateUsername, updateProfile, signOut }),
    [user, loading, setSession, updateUsername, updateProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider.")
  return context
}
