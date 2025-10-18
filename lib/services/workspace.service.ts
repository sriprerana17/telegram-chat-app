// Firebase Workspace Service Layer
// Handles all workspace CRUD operations for Nexus Workspace

import { ref, set, get, update, remove, push, onValue, off } from "firebase/database"
import { getFirebaseDatabase } from "../firebase"
import { FIREBASE_PATHS, ERROR_MESSAGES, SUCCESS_MESSAGES, FREE_TIER_LIMITS } from "../constants"
import { validateWorkspaceName } from "../utils/validation"
import { generateUUID } from "../utils/helpers"
import type { WorkspaceMetadata, WorkspaceMember, Workspace, UserRole } from "../types"

// ============================================================================
// CREATE WORKSPACE
// ============================================================================

export async function createWorkspace(
  userId: string,
  workspaceName: string
): Promise<{ success: boolean; workspace?: Workspace; error?: string }> {
  try {
    // Validate workspace name
    const validation = validateWorkspaceName(workspaceName)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }

    // Check if user has reached workspace limit
    const database = getFirebaseDatabase()
    const userRef = ref(database, FIREBASE_PATHS.user(userId))
    const userSnapshot = await get(userRef)
    
    if (userSnapshot.exists()) {
      const userData = userSnapshot.val()
      const ownedWorkspaces = userData.workspaceIds?.filter(async (wsId: string) => {
        const wsRef = ref(database, `${FIREBASE_PATHS.workspace(wsId)}/metadata`)
        const wsSnap = await get(wsRef)
        return wsSnap.exists() && wsSnap.val().ownerId === userId
      }) || []
      
      if (ownedWorkspaces.length >= FREE_TIER_LIMITS.MAX_WORKSPACES_OWNED) {
        return { success: false, error: ERROR_MESSAGES.WORKSPACE.MAX_LIMIT }
      }
    }

    const workspaceId = generateUUID()
    const now = Date.now()

    // Create workspace metadata
    const metadata: WorkspaceMetadata = {
      id: workspaceId,
      name: workspaceName,
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
      taskCount: 0,
      fileCount: 0,
    }

    // Create owner member entry
    const ownerMember: WorkspaceMember = {
      userId,
      role: "owner",
      joinedAt: now,
      lastActiveAt: now,
    }

    // Write workspace data
    const workspaceRef = ref(database, FIREBASE_PATHS.workspace(workspaceId))
    await set(workspaceRef, {
      metadata,
      members: {
        [userId]: ownerMember,
      },
      tasks: {},
      files: {},
    })

    // Update user's workspace list
    const userWorkspaceIds = userSnapshot.exists() 
      ? (userSnapshot.val().workspaceIds || [])
      : []
    
    await update(userRef, {
      workspaceIds: [...userWorkspaceIds, workspaceId],
    })

    return {
      success: true,
      workspace: {
        ...metadata,
        members: { [userId]: ownerMember },
      },
    }
  } catch (error: any) {
    console.error("Create workspace error:", error)
    return { success: false, error: error.message || "Failed to create workspace" }
  }
}

// ============================================================================
// GET WORKSPACE
// ============================================================================

export async function getWorkspace(
  workspaceId: string
): Promise<{ success: boolean; workspace?: Workspace; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const workspaceRef = ref(database, FIREBASE_PATHS.workspace(workspaceId))
    const snapshot = await get(workspaceRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Workspace not found" }
    }

    const data = snapshot.val()
    return {
      success: true,
      workspace: {
        ...data.metadata,
        members: data.members || {},
      },
    }
  } catch (error: any) {
    console.error("Get workspace error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// UPDATE WORKSPACE
// ============================================================================

export async function updateWorkspace(
  workspaceId: string,
  userId: string,
  updates: Partial<Pick<WorkspaceMetadata, "name">>
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate name if provided
    if (updates.name) {
      const validation = validateWorkspaceName(updates.name)
      if (!validation.valid) {
        return { success: false, error: validation.error }
      }
    }

    // Check if user is owner
    const database = getFirebaseDatabase()
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const snapshot = await get(metadataRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Workspace not found" }
    }

    const metadata = snapshot.val()
    if (metadata.ownerId !== userId) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.NOT_OWNER }
    }

    // Update workspace
    await update(metadataRef, {
      ...updates,
      updatedAt: Date.now(),
    })

    return { success: true }
  } catch (error: any) {
    console.error("Update workspace error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// DELETE WORKSPACE
// ============================================================================

export async function deleteWorkspace(
  workspaceId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    
    // Check if user is owner
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const snapshot = await get(metadataRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Workspace not found" }
    }

    const metadata = snapshot.val()
    if (metadata.ownerId !== userId) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.NOT_OWNER }
    }

    // Get all members
    const membersRef = ref(database, FIREBASE_PATHS.workspaceMembers(workspaceId))
    const membersSnapshot = await get(membersRef)
    const members = membersSnapshot.val() || {}

    // Remove workspace from all members' workspace lists
    for (const memberId of Object.keys(members)) {
      const userRef = ref(database, FIREBASE_PATHS.user(memberId))
      const userSnapshot = await get(userRef)
      
      if (userSnapshot.exists()) {
        const userData = userSnapshot.val()
        const workspaceIds = (userData.workspaceIds || []).filter(
          (id: string) => id !== workspaceId
        )
        await update(userRef, { workspaceIds })
      }
    }

    // Delete workspace
    const workspaceRef = ref(database, FIREBASE_PATHS.workspace(workspaceId))
    await remove(workspaceRef)

    return { success: true }
  } catch (error: any) {
    console.error("Delete workspace error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// ADD MEMBER
// ============================================================================

export async function addWorkspaceMember(
  workspaceId: string,
  inviterId: string,
  inviteeEmail: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()

    // Check if inviter is owner
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const metadataSnapshot = await get(metadataRef)

    if (!metadataSnapshot.exists()) {
      return { success: false, error: "Workspace not found" }
    }

    const metadata = metadataSnapshot.val()
    if (metadata.ownerId !== inviterId) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.NOT_OWNER }
    }

    // Find user by email
    const usersRef = ref(database, FIREBASE_PATHS.USERS)
    const usersSnapshot = await get(usersRef)
    
    let inviteeId: string | null = null
    if (usersSnapshot.exists()) {
      const users = usersSnapshot.val()
      for (const [uid, userData] of Object.entries(users as any)) {
        if (userData.email === inviteeEmail) {
          inviteeId = uid
          break
        }
      }
    }

    if (!inviteeId) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.USER_NOT_FOUND }
    }

    // Check if already a member
    const membersRef = ref(database, FIREBASE_PATHS.workspaceMembers(workspaceId))
    const membersSnapshot = await get(membersRef)
    const members = membersSnapshot.val() || {}

    if (members[inviteeId]) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.ALREADY_MEMBER }
    }

    // Check member limit
    if (Object.keys(members).length >= FREE_TIER_LIMITS.MAX_WORKSPACE_MEMBERS) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.MEMBER_LIMIT }
    }

    // Add member
    const newMember: WorkspaceMember = {
      userId: inviteeId,
      role: "member",
      joinedAt: Date.now(),
      invitedBy: inviterId,
      lastActiveAt: Date.now(),
    }

    const memberRef = ref(database, `${FIREBASE_PATHS.workspaceMembers(workspaceId)}/${inviteeId}`)
    await set(memberRef, newMember)

    // Add workspace to user's list
    const userRef = ref(database, FIREBASE_PATHS.user(inviteeId))
    const userSnapshot = await get(userRef)
    
    if (userSnapshot.exists()) {
      const userData = userSnapshot.val()
      const workspaceIds = userData.workspaceIds || []
      await update(userRef, {
        workspaceIds: [...workspaceIds, workspaceId],
      })
    }

    return { success: true }
  } catch (error: any) {
    console.error("Add member error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// REMOVE MEMBER
// ============================================================================

export async function removeWorkspaceMember(
  workspaceId: string,
  ownerId: string,
  memberId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()

    // Check if user is owner
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const snapshot = await get(metadataRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Workspace not found" }
    }

    const metadata = snapshot.val()
    if (metadata.ownerId !== ownerId) {
      return { success: false, error: ERROR_MESSAGES.WORKSPACE.NOT_OWNER }
    }

    // Cannot remove owner
    if (memberId === ownerId) {
      return { success: false, error: "Cannot remove workspace owner" }
    }

    // Remove member
    const memberRef = ref(database, `${FIREBASE_PATHS.workspaceMembers(workspaceId)}/${memberId}`)
    await remove(memberRef)

    // Remove workspace from user's list
    const userRef = ref(database, FIREBASE_PATHS.user(memberId))
    const userSnapshot = await get(userRef)
    
    if (userSnapshot.exists()) {
      const userData = userSnapshot.val()
      const workspaceIds = (userData.workspaceIds || []).filter(
        (id: string) => id !== workspaceId
      )
      await update(userRef, { workspaceIds })
    }

    return { success: true }
  } catch (error: any) {
    console.error("Remove member error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// GET USER WORKSPACES
// ============================================================================

export async function getUserWorkspaces(
  userId: string
): Promise<{ success: boolean; workspaces?: Workspace[]; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const userRef = ref(database, FIREBASE_PATHS.user(userId))
    const userSnapshot = await get(userRef)

    if (!userSnapshot.exists()) {
      return { success: true, workspaces: [] }
    }

    const userData = userSnapshot.val()
    const workspaceIds = userData.workspaceIds || []

    const workspaces: Workspace[] = []
    for (const workspaceId of workspaceIds) {
      const workspaceRef = ref(database, FIREBASE_PATHS.workspace(workspaceId))
      const workspaceSnapshot = await get(workspaceRef)
      
      if (workspaceSnapshot.exists()) {
        const data = workspaceSnapshot.val()
        workspaces.push({
          ...data.metadata,
          members: data.members || {},
        })
      }
    }

    return { success: true, workspaces }
  } catch (error: any) {
    console.error("Get user workspaces error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// LISTEN TO WORKSPACE CHANGES
// ============================================================================

export function listenToWorkspace(
  workspaceId: string,
  callback: (workspace: Workspace | null) => void
): () => void {
  const database = getFirebaseDatabase()
  const workspaceRef = ref(database, FIREBASE_PATHS.workspace(workspaceId))

  const listener = onValue(workspaceRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val()
      callback({
        ...data.metadata,
        members: data.members || {},
      })
    } else {
      callback(null)
    }
  })

  // Return cleanup function
  return () => {
    off(workspaceRef, "value", listener)
  }
}
