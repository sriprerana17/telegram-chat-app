// Firebase Authentication Service Layer
// Handles all authentication operations for Nexus Workspace

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth"
import { ref, set, serverTimestamp } from "firebase/database"
import { getFirebaseAuth, getFirebaseDatabase } from "../firebase"
import { FIREBASE_PATHS, ERROR_MESSAGES } from "../constants"
import { validateEmail, validatePassword, validateDisplayName } from "../utils/validation"
import { generateAvatarInitial } from "../utils/helpers"
import type { User, SignUpFormData, SignInFormData } from "../types"

// ============================================================================
// SIGN UP
// ============================================================================

export async function signUp(data: SignUpFormData): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    // Validate inputs
    const emailValidation = validateEmail(data.email)
    if (!emailValidation.valid) {
      return { success: false, error: emailValidation.error }
    }

    const passwordValidation = validatePassword(data.password)
    if (!passwordValidation.valid) {
      return { success: false, error: passwordValidation.error }
    }

    const displayNameValidation = validateDisplayName(data.displayName)
    if (!displayNameValidation.valid) {
      return { success: false, error: displayNameValidation.error }
    }

    const auth = getFirebaseAuth()
    const database = getFirebaseDatabase()

    // Create user account
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password
    )

    const firebaseUser = userCredential.user

    // Update profile with display name
    await updateProfile(firebaseUser, {
      displayName: data.displayName,
    })

    // Create user profile in Realtime Database
    const avatar = generateAvatarInitial(data.displayName)
    const userProfile: Omit<User, "uid"> = {
      email: data.email,
      displayName: data.displayName,
      avatar,
      createdAt: Date.now(),
      lastSeen: Date.now(),
      status: "online",
      workspaceIds: [],
    }

    const userRef = ref(database, FIREBASE_PATHS.user(firebaseUser.uid))
    await set(userRef, {
      uid: firebaseUser.uid,
      ...userProfile,
    })

    return {
      success: true,
      user: {
        uid: firebaseUser.uid,
        ...userProfile,
      },
    }
  } catch (error: any) {
    console.error("Sign up error:", error)
    
    // Handle Firebase auth errors
    if (error.code === "auth/email-already-in-use") {
      return { success: false, error: ERROR_MESSAGES.AUTH.EMAIL_IN_USE }
    }
    if (error.code === "auth/invalid-email") {
      return { success: false, error: ERROR_MESSAGES.AUTH.INVALID_EMAIL }
    }
    if (error.code === "auth/weak-password") {
      return { success: false, error: ERROR_MESSAGES.AUTH.WEAK_PASSWORD }
    }
    if (error.code === "auth/network-request-failed") {
      return { success: false, error: ERROR_MESSAGES.AUTH.NETWORK_ERROR }
    }

    return { success: false, error: ERROR_MESSAGES.AUTH.UNKNOWN }
  }
}

// ============================================================================
// SIGN IN
// ============================================================================

export async function signIn(data: SignInFormData): Promise<{ success: boolean; user?: FirebaseUser; error?: string }> {
  try {
    // Validate inputs
    const emailValidation = validateEmail(data.email)
    if (!emailValidation.valid) {
      return { success: false, error: emailValidation.error }
    }

    const passwordValidation = validatePassword(data.password)
    if (!passwordValidation.valid) {
      return { success: false, error: passwordValidation.error }
    }

    const auth = getFirebaseAuth()
    const database = getFirebaseDatabase()

    // Sign in user
    const userCredential = await signInWithEmailAndPassword(
      auth,
      data.email,
      data.password
    )

    // Update last seen
    const userRef = ref(database, FIREBASE_PATHS.user(userCredential.user.uid))
    await set(userRef, {
      lastSeen: Date.now(),
      status: "online",
    }, { merge: true } as any)

    return {
      success: true,
      user: userCredential.user,
    }
  } catch (error: any) {
    console.error("Sign in error:", error)
    
    // Handle Firebase auth errors
    if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password") {
      return { success: false, error: ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS }
    }
    if (error.code === "auth/invalid-email") {
      return { success: false, error: ERROR_MESSAGES.AUTH.INVALID_EMAIL }
    }
    if (error.code === "auth/network-request-failed") {
      return { success: false, error: ERROR_MESSAGES.AUTH.NETWORK_ERROR }
    }

    return { success: false, error: ERROR_MESSAGES.AUTH.UNKNOWN }
  }
}

// ============================================================================
// SIGN OUT
// ============================================================================

export async function signOutUser(): Promise<{ success: boolean; error?: string }> {
  try {
    const auth = getFirebaseAuth()
    const database = getFirebaseDatabase()
    
    const user = auth.currentUser
    if (user) {
      // Update status to offline
      const userRef = ref(database, FIREBASE_PATHS.user(user.uid))
      await set(userRef, {
        lastSeen: Date.now(),
        status: "offline",
      }, { merge: true } as any)
    }

    await signOut(auth)
    return { success: true }
  } catch (error: any) {
    console.error("Sign out error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.AUTH.UNKNOWN }
  }
}

// ============================================================================
// PASSWORD RESET
// ============================================================================

export async function resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate email
    const emailValidation = validateEmail(email)
    if (!emailValidation.valid) {
      return { success: false, error: emailValidation.error }
    }

    const auth = getFirebaseAuth()
    await sendPasswordResetEmail(auth, email)

    return { success: true }
  } catch (error: any) {
    console.error("Password reset error:", error)
    
    if (error.code === "auth/user-not-found") {
      return { success: false, error: ERROR_MESSAGES.AUTH.USER_NOT_FOUND }
    }
    if (error.code === "auth/invalid-email") {
      return { success: false, error: ERROR_MESSAGES.AUTH.INVALID_EMAIL }
    }
    if (error.code === "auth/network-request-failed") {
      return { success: false, error: ERROR_MESSAGES.AUTH.NETWORK_ERROR }
    }

    return { success: false, error: ERROR_MESSAGES.AUTH.UNKNOWN }
  }
}

// ============================================================================
// UPDATE USER STATUS
// ============================================================================

export async function updateUserStatus(
  userId: string,
  status: "online" | "offline" | "away"
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const userRef = ref(database, FIREBASE_PATHS.user(userId))
    
    await set(userRef, {
      status,
      lastSeen: Date.now(),
    }, { merge: true } as any)

    return { success: true }
  } catch (error: any) {
    console.error("Update user status error:", error)
    return { success: false, error: error.message }
  }
}
