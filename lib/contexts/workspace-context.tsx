"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState, useCallback } from "react"
import { useAuth } from "../auth-context"
import * as workspaceService from "../services/workspace.service"
import { STORAGE_KEYS } from "../constants"
import { trackWorkspaceCreated } from "../services/analytics.service"
import type { Workspace } from "../types"

interface WorkspaceContextType {
  workspaces: Workspace[]
  activeWorkspace: Workspace | null
  loading: boolean
  error: string | null
  setActiveWorkspace: (workspaceId: string) => void
  createWorkspace: (name: string) => Promise<{ success: boolean; error?: string }>
  updateWorkspace: (workspaceId: string, updates: Partial<Workspace>) => Promise<{ success: boolean; error?: string }>
  deleteWorkspace: (workspaceId: string) => Promise<{ success: boolean; error?: string }>
  addMember: (workspaceId: string, email: string) => Promise<{ success: boolean; error?: string }>
  removeMember: (workspaceId: string, userId: string) => Promise<{ success: boolean; error?: string }>
  refreshWorkspaces: () => Promise<void>
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined)

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [activeWorkspace, setActiveWorkspaceState] = useState<Workspace | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load workspaces
  const loadWorkspaces = useCallback(async () => {
    if (!user) {
      setWorkspaces([])
      setActiveWorkspaceState(null)
      setLoading(false)
      return
    }

    try {
      const result = await workspaceService.getUserWorkspaces(user.uid)
      
      if (result.success && result.workspaces) {
        setWorkspaces(result.workspaces)
        
        // Load or set active workspace
        const savedWorkspaceId = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKSPACE)
        const savedWorkspace = result.workspaces.find(w => w.id === savedWorkspaceId)
        
        if (savedWorkspace) {
          setActiveWorkspaceState(savedWorkspace)
        } else if (result.workspaces.length > 0) {
          // Set first workspace as active
          setActiveWorkspaceState(result.workspaces[0])
          localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKSPACE, result.workspaces[0].id)
        }
      } else {
        setError(result.error || "Failed to load workspaces")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load workspaces")
    } finally {
      setLoading(false)
    }
  }, [user])

  // Load workspaces when user changes
  useEffect(() => {
    loadWorkspaces()
  }, [loadWorkspaces])

  // Listen to active workspace changes
  useEffect(() => {
    if (!activeWorkspace) return

    const unsubscribe = workspaceService.listenToWorkspace(activeWorkspace.id, (workspace) => {
      if (workspace) {
        setActiveWorkspaceState(workspace)
        // Update in workspaces array
        setWorkspaces(prev => 
          prev.map(w => w.id === workspace.id ? workspace : w)
        )
      } else {
        // Workspace was deleted
        setActiveWorkspaceState(null)
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKSPACE)
        loadWorkspaces()
      }
    })

    return () => {
      unsubscribe()
    }
  }, [activeWorkspace?.id, loadWorkspaces])

  const handleSetActiveWorkspace = useCallback((workspaceId: string) => {
    const workspace = workspaces.find(w => w.id === workspaceId)
    if (workspace) {
      setActiveWorkspaceState(workspace)
      localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKSPACE, workspaceId)
    }
  }, [workspaces])

  const handleCreateWorkspace = useCallback(async (name: string) => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    setError(null)
    const result = await workspaceService.createWorkspace(user.uid, name)
    
    if (result.success && result.workspace) {
      // Track analytics
      trackWorkspaceCreated(result.workspace.id, user.uid)
      
      // Reload workspaces
      await loadWorkspaces()
      
      // Set as active
      handleSetActiveWorkspace(result.workspace.id)
    } else {
      setError(result.error || "Failed to create workspace")
    }
    
    return result
  }, [user, loadWorkspaces, handleSetActiveWorkspace])

  const handleUpdateWorkspace = useCallback(async (
    workspaceId: string, 
    updates: Partial<Pick<Workspace, "name">>
  ) => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    setError(null)
    const result = await workspaceService.updateWorkspace(workspaceId, user.uid, updates)
    
    if (!result.success) {
      setError(result.error || "Failed to update workspace")
    }
    
    return result
  }, [user])

  const handleDeleteWorkspace = useCallback(async (workspaceId: string) => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    setError(null)
    const result = await workspaceService.deleteWorkspace(workspaceId, user.uid)
    
    if (result.success) {
      // Reload workspaces
      await loadWorkspaces()
    } else {
      setError(result.error || "Failed to delete workspace")
    }
    
    return result
  }, [user, loadWorkspaces])

  const handleAddMember = useCallback(async (workspaceId: string, email: string) => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    setError(null)
    const result = await workspaceService.addWorkspaceMember(workspaceId, user.uid, email)
    
    if (!result.success) {
      setError(result.error || "Failed to add member")
    }
    
    return result
  }, [user])

  const handleRemoveMember = useCallback(async (workspaceId: string, userId: string) => {
    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    setError(null)
    const result = await workspaceService.removeWorkspaceMember(workspaceId, user.uid, userId)
    
    if (!result.success) {
      setError(result.error || "Failed to remove member")
    }
    
    return result
  }, [user])

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        loading,
        error,
        setActiveWorkspace: handleSetActiveWorkspace,
        createWorkspace: handleCreateWorkspace,
        updateWorkspace: handleUpdateWorkspace,
        deleteWorkspace: handleDeleteWorkspace,
        addMember: handleAddMember,
        removeMember: handleRemoveMember,
        refreshWorkspaces: loadWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider")
  }
  return context
}
