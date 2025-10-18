"use client"

import { useState, useEffect, useCallback } from "react"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import { useAuth } from "@/lib/auth-context"
import * as fileService from "@/lib/services/file.service"
import type { FileMetadata } from "@/lib/types"
import { toast } from "sonner"

export function useFiles() {
  const { activeWorkspace } = useWorkspace()
  const { user } = useAuth()
  const [files, setFiles] = useState<FileMetadata[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Real-time listener for files
  useEffect(() => {
    if (!activeWorkspace) {
      setFiles([])
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = fileService.listenToWorkspaceFiles(
      activeWorkspace.id,
      (updatedFiles) => {
        setFiles(updatedFiles)
        setLoading(false)
        setError(null)
      }
    )

    return () => unsubscribe()
  }, [activeWorkspace?.id])

  // Upload file
  const uploadFile = useCallback(
    async (
      file: File,
      onProgress?: (progress: number) => void
    ): Promise<{ success: boolean; error?: string; fileMetadata?: FileMetadata }> => {
      if (!activeWorkspace || !user) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      const result = await fileService.uploadFile(
        activeWorkspace.id,
        user.uid,
        file,
        onProgress
      )

      if (result.success) {
        toast.success("File uploaded successfully")
      } else {
        toast.error(result.error || "Failed to upload file")
      }

      return result
    },
    [activeWorkspace, user]
  )

  // Download file
  const downloadFile = useCallback(
    async (fileId: string, fileName: string) => {
      if (!activeWorkspace) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      const result = await fileService.downloadFile(activeWorkspace.id, fileId, fileName)

      if (!result.success) {
        toast.error(result.error || "Failed to download file")
      }

      return result
    },
    [activeWorkspace]
  )

  // Delete file
  const deleteFile = useCallback(
    async (fileId: string) => {
      if (!activeWorkspace) {
        toast.error("No active workspace")
        return { success: false, error: "No active workspace" }
      }

      // Optimistic update
      const originalFiles = files
      setFiles((prev) => prev.filter((f) => f.id !== fileId))

      const result = await fileService.deleteFile(activeWorkspace.id, fileId)

      if (result.success) {
        toast.success("File deleted successfully")
      } else {
        // Rollback
        setFiles(originalFiles)
        toast.error(result.error || "Failed to delete file")
      }

      return result
    },
    [activeWorkspace, files]
  )

  return {
    files,
    loading,
    error,
    uploadFile,
    downloadFile,
    deleteFile,
  }
}
