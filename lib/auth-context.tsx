"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth"
import { ref, onValue, off } from "firebase/database"
import { getFirebaseAuth, getFirebaseDatabase } from "./firebase"
import { FIREBASE_PATHS } from "./constants"
import { setAnalyticsUserId } from "./services/analytics.service"
import type { User, SignUpFormData, SignInFormData } from "./types"
import * as authService from "./services/auth.service"

interface AuthContextType {
  user: User | null
  firebaseUser: FirebaseUser | null
  loading: boolean
  error: string | null
  signUp: (data: SignUpFormData) => Promise<{ success: boolean; error?: string }>
  signIn: (data: SignInFormData) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<{ success: boolean; error?: string }>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const auth = getFirebaseAuth()
      const database = getFirebaseDatabase()

      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setFirebaseUser(currentUser)

        if (currentUser) {
          // Set analytics user ID
          setAnalyticsUserId(currentUser.uid)

          // Listen to user profile in Realtime Database
          const userRef = ref(database, FIREBASE_PATHS.user(currentUser.uid))
          const userListener = onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
              setUser(snapshot.val() as User)
            } else {
              setUser(null)
            }
            setLoading(false)
          })

          // Cleanup user listener
          return () => {
            off(userRef, "value", userListener)
          }
        } else {
          setUser(null)
          setLoading(false)
        }
      })

      return () => unsubscribe()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Auth initialization failed")
      setLoading(false)
    }
  }, [])

  const handleSignUp = async (data: SignUpFormData) => {
    setError(null)
    const result = await authService.signUp(data)
    if (!result.success) {
      setError(result.error || "Sign up failed")
    }
    return result
  }

  const handleSignIn = async (data: SignInFormData) => {
    setError(null)
    const result = await authService.signIn(data)
    if (!result.success) {
      setError(result.error || "Sign in failed")
    }
    return result
  }

  const handleSignOut = async () => {
    setError(null)
    const result = await authService.signOutUser()
    if (!result.success) {
      setError(result.error || "Sign out failed")
    }
    return result
  }

  const handleResetPassword = async (email: string) => {
    setError(null)
    const result = await authService.resetPassword(email)
    if (!result.success) {
      setError(result.error || "Password reset failed")
    }
    return result
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        error,
        signUp: handleSignUp,
        signIn: handleSignIn,
        signOut: handleSignOut,
        resetPassword: handleResetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
