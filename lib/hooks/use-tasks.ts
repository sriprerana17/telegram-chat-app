"use client"

import { useState, useEffect, useCallback } from "react"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import { useAuth } from "@/lib/auth-context"
import * as taskService from "@/lib/services/task.service"
import type { Task, TaskStatus, TaskPriority, CreateTaskData, UpdateTaskData } from "@/lib/types"
import { toast } from "sonner"

export function useTasks() {
  const { activeWorkspace } = useWorkspace()
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Real-time listener for tasks
  useEffect(() => {
    if (!activeWorkspace) {
      setTasks([])
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = taskService.listenToWorkspaceTasks(
      activeWorkspace.id,
      (updatedTasks) => {
        setTasks(updatedTasks)
        setLoading(false)
        setError(null)
      }
    )

    return () => unsubscribe()
  }, [activeWorkspace?.id])

  // Create task with optimistic update
  const createTask = useCallback(
    async (data: CreateTaskData) => {
      if (!activeWorkspace || !user) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      const tempId = `temp-${Date.now()}`
      const optimisticTask: Task = {
        id: tempId,
        workspaceId: activeWorkspace.id,
        title: data.title,
        description: data.description,
        status: data.status || TaskStatus.DRAFT,
        createdBy: user.uid,
        assignedTo: data.assignedTo,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        priority: data.priority,
        dueDate: data.dueDate,
        tags: data.tags,
      }

      // Optimistic update
      setTasks((prev) => [optimisticTask, ...prev])

      const result = await taskService.createTask(
        activeWorkspace.id,
        user.uid,
        data
      )

      if (result.success) {
        toast.success("Task created successfully")
        // Remove optimistic task, real one will come from listener
        setTasks((prev) => prev.filter((t) => t.id !== tempId))
      } else {
        // Rollback optimistic update
        setTasks((prev) => prev.filter((t) => t.id !== tempId))
        toast.error(result.error || "Failed to create task")
      }

      return result
    },
    [activeWorkspace, user]
  )

  // Update task with optimistic update
  const updateTask = useCallback(
    async (taskId: string, data: UpdateTaskData) => {
      if (!activeWorkspace) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      // Store original for rollback
      const originalTasks = tasks
      const taskIndex = tasks.findIndex((t) => t.id === taskId)
      if (taskIndex === -1) {
        return { success: false, error: "Task not found" }
      }

      // Optimistic update
      const updatedTasks = [...tasks]
      updatedTasks[taskIndex] = {
        ...updatedTasks[taskIndex],
        ...data,
        updatedAt: Date.now(),
      }
      setTasks(updatedTasks)

      const result = await taskService.updateTask(activeWorkspace.id, taskId, data)

      if (result.success) {
        toast.success("Task updated successfully")
      } else {
        // Rollback
        setTasks(originalTasks)
        toast.error(result.error || "Failed to update task")
      }

      return result
    },
    [activeWorkspace, tasks]
  )

  // Toggle task status
  const toggleTaskStatus = useCallback(
    async (taskId: string) => {
      const task = tasks.find((t) => t.id === taskId)
      if (!task) return { success: false, error: "Task not found" }

      let newStatus: TaskStatus
      if (task.status === TaskStatus.COMPLETE) {
        newStatus = TaskStatus.IN_PROGRESS
      } else if (task.status === TaskStatus.IN_PROGRESS) {
        newStatus = TaskStatus.COMPLETE
      } else {
        newStatus = TaskStatus.IN_PROGRESS
      }

      const updateData: UpdateTaskData = {
        status: newStatus,
        completedAt: newStatus === TaskStatus.COMPLETE ? Date.now() : undefined,
      }

      return updateTask(taskId, updateData)
    },
    [tasks, updateTask]
  )

  // Delete task with optimistic update
  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!activeWorkspace) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      // Store original for rollback
      const originalTasks = tasks

      // Optimistic update
      setTasks((prev) => prev.filter((t) => t.id !== taskId))

      const result = await taskService.deleteTask(activeWorkspace.id, taskId)

      if (result.success) {
        toast.success("Task deleted successfully")
      } else {
        // Rollback
        setTasks(originalTasks)
        toast.error(result.error || "Failed to delete task")
      }

      return result
    },
    [activeWorkspace, tasks]
  )

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
  }
}
