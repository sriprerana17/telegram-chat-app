// Firebase Task Service Layer
// Handles all task CRUD operations with real-time synchronization

import { ref, set, get, update, remove, onValue, off, query, orderByChild } from "firebase/database"
import { getFirebaseDatabase } from "../firebase"
import { FIREBASE_PATHS, ERROR_MESSAGES, VALIDATION_RULES } from "../constants"
import { validateTaskTitle, validateTaskDescription } from "../utils/validation"
import { generateUUID } from "../utils/helpers"
import type { Task, TaskStatus, TaskPriority, TaskFormData } from "../types"

// ============================================================================
// CREATE TASK
// ============================================================================

export async function createTask(
  workspaceId: string,
  userId: string,
  data: TaskFormData
): Promise<{ success: boolean; task?: Task; error?: string }> {
  try {
    // Validate task data
    const titleValidation = validateTaskTitle(data.title)
    if (!titleValidation.valid) {
      return { success: false, error: titleValidation.error }
    }

    if (data.description) {
      const descValidation = validateTaskDescription(data.description)
      if (!descValidation.valid) {
        return { success: false, error: descValidation.error }
      }
    }

    if (data.tags && data.tags.length > VALIDATION_RULES.TAGS.MAX_COUNT) {
      return { success: false, error: VALIDATION_RULES.TAGS.ERROR }
    }

    const database = getFirebaseDatabase()
    const taskId = generateUUID()
    const now = Date.now()

    const task: Task = {
      id: taskId,
      workspaceId,
      title: data.title,
      description: data.description,
      status: "draft",
      createdBy: userId,
      assignedTo: data.assignedTo,
      createdAt: now,
      updatedAt: now,
      dueDate: data.dueDate,
      priority: data.priority,
      tags: data.tags,
      attachments: [],
    }

    // Save task
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    await set(taskRef, task)

    // Increment workspace task count
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const metadataSnapshot = await get(metadataRef)
    
    if (metadataSnapshot.exists()) {
      const metadata = metadataSnapshot.val()
      await update(metadataRef, {
        taskCount: (metadata.taskCount || 0) + 1,
        updatedAt: now,
      })
    }

    return { success: true, task }
  } catch (error: any) {
    console.error("Create task error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.TASK.CREATE_FAILED }
  }
}

// ============================================================================
// GET TASK
// ============================================================================

export async function getTask(
  workspaceId: string,
  taskId: string
): Promise<{ success: boolean; task?: Task; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    const snapshot = await get(taskRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Task not found" }
    }

    return { success: true, task: snapshot.val() }
  } catch (error: any) {
    console.error("Get task error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// UPDATE TASK
// ============================================================================

export async function updateTask(
  workspaceId: string,
  taskId: string,
  userId: string,
  updates: Partial<Omit<Task, "id" | "workspaceId" | "createdBy" | "createdAt">>
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate updates
    if (updates.title) {
      const titleValidation = validateTaskTitle(updates.title)
      if (!titleValidation.valid) {
        return { success: false, error: titleValidation.error }
      }
    }

    if (updates.description) {
      const descValidation = validateTaskDescription(updates.description)
      if (!descValidation.valid) {
        return { success: false, error: descValidation.error }
      }
    }

    if (updates.tags && updates.tags.length > VALIDATION_RULES.TAGS.MAX_COUNT) {
      return { success: false, error: VALIDATION_RULES.TAGS.ERROR }
    }

    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    
    // Check if task exists
    const snapshot = await get(taskRef)
    if (!snapshot.exists()) {
      return { success: false, error: "Task not found" }
    }

    // Update task
    await update(taskRef, {
      ...updates,
      updatedAt: Date.now(),
    })

    return { success: true }
  } catch (error: any) {
    console.error("Update task error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.TASK.UPDATE_FAILED }
  }
}

// ============================================================================
// UPDATE TASK STATUS
// ============================================================================

export async function updateTaskStatus(
  workspaceId: string,
  taskId: string,
  status: TaskStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    
    const updates: any = {
      status,
      updatedAt: Date.now(),
    }

    // Set completedAt when marking as complete
    if (status === "complete") {
      updates.completedAt = Date.now()
    }

    await update(taskRef, updates)
    return { success: true }
  } catch (error: any) {
    console.error("Update task status error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.TASK.UPDATE_FAILED }
  }
}

// ============================================================================
// DELETE TASK
// ============================================================================

export async function deleteTask(
  workspaceId: string,
  taskId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    
    // Check if task exists and user has permission
    const snapshot = await get(taskRef)
    if (!snapshot.exists()) {
      return { success: false, error: "Task not found" }
    }

    const task = snapshot.val()
    
    // Check if user is task creator or workspace owner
    const metadataRef = ref(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const metadataSnapshot = await get(metadataRef)
    
    if (metadataSnapshot.exists()) {
      const metadata = metadataSnapshot.val()
      const isOwner = metadata.ownerId === userId
      const isCreator = task.createdBy === userId

      if (!isOwner && !isCreator) {
        return { success: false, error: "Permission denied" }
      }
    }

    // Delete task
    await remove(taskRef)

    // Decrement workspace task count
    if (metadataSnapshot.exists()) {
      const metadata = metadataSnapshot.val()
      await update(metadataRef, {
        taskCount: Math.max((metadata.taskCount || 1) - 1, 0),
        updatedAt: Date.now(),
      })
    }

    return { success: true }
  } catch (error: any) {
    console.error("Delete task error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.TASK.DELETE_FAILED }
  }
}

// ============================================================================
// GET WORKSPACE TASKS
// ============================================================================

export async function getWorkspaceTasks(
  workspaceId: string
): Promise<{ success: boolean; tasks?: Task[]; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const tasksRef = ref(database, FIREBASE_PATHS.workspaceTasks(workspaceId))
    const snapshot = await get(tasksRef)

    if (!snapshot.exists()) {
      return { success: true, tasks: [] }
    }

    const tasksObj = snapshot.val()
    const tasks = Object.values(tasksObj) as Task[]

    return { success: true, tasks }
  } catch (error: any) {
    console.error("Get workspace tasks error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// LISTEN TO WORKSPACE TASKS
// ============================================================================

export function listenToWorkspaceTasks(
  workspaceId: string,
  callback: (tasks: Task[]) => void
): () => void {
  const database = getFirebaseDatabase()
  const tasksRef = ref(database, FIREBASE_PATHS.workspaceTasks(workspaceId))

  const listener = onValue(tasksRef, (snapshot) => {
    if (snapshot.exists()) {
      const tasksObj = snapshot.val()
      const tasks = Object.values(tasksObj) as Task[]
      callback(tasks)
    } else {
      callback([])
    }
  })

  // Return cleanup function
  return () => {
    off(tasksRef, "value", listener)
  }
}

// ============================================================================
// LISTEN TO SINGLE TASK
// ============================================================================

export function listenToTask(
  workspaceId: string,
  taskId: string,
  callback: (task: Task | null) => void
): () => void {
  const database = getFirebaseDatabase()
  const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))

  const listener = onValue(taskRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val())
    } else {
      callback(null)
    }
  })

  // Return cleanup function
  return () => {
    off(taskRef, "value", listener)
  }
}

// ============================================================================
// ADD ATTACHMENT TO TASK
// ============================================================================

export async function addTaskAttachment(
  workspaceId: string,
  taskId: string,
  fileId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    const snapshot = await get(taskRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Task not found" }
    }

    const task = snapshot.val()
    const attachments = task.attachments || []

    if (attachments.length >= VALIDATION_RULES.ATTACHMENTS.MAX_COUNT) {
      return { success: false, error: VALIDATION_RULES.ATTACHMENTS.ERROR }
    }

    await update(taskRef, {
      attachments: [...attachments, fileId],
      updatedAt: Date.now(),
    })

    return { success: true }
  } catch (error: any) {
    console.error("Add task attachment error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// REMOVE ATTACHMENT FROM TASK
// ============================================================================

export async function removeTaskAttachment(
  workspaceId: string,
  taskId: string,
  fileId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const taskRef = ref(database, FIREBASE_PATHS.task(workspaceId, taskId))
    const snapshot = await get(taskRef)

    if (!snapshot.exists()) {
      return { success: false, error: "Task not found" }
    }

    const task = snapshot.val()
    const attachments = (task.attachments || []).filter((id: string) => id !== fileId)

    await update(taskRef, {
      attachments,
      updatedAt: Date.now(),
    })

    return { success: true }
  } catch (error: any) {
    console.error("Remove task attachment error:", error)
    return { success: false, error: error.message }
  }
}
