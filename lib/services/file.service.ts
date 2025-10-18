// Firebase File Service Layer
// Handles file upload, download, and deletion with Cloud Storage

import { 
  ref as storageRef, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject,
  type UploadTask 
} from "firebase/storage"
import { ref as dbRef, set, get, update, remove, onValue, off } from "firebase/database"
import { getFirebaseStorage, getFirebaseDatabase } from "../firebase"
import { FIREBASE_PATHS, ERROR_MESSAGES, FREE_TIER_LIMITS } from "../constants"
import { validateFile } from "../utils/validation"
import { generateUUID, getFileExtension } from "../utils/helpers"
import type { FileMetadata, FileUploadProgress } from "../types"

// ============================================================================
// UPLOAD FILE
// ============================================================================

export async function uploadFile(
  workspaceId: string,
  userId: string,
  file: File,
  onProgress?: (progress: FileUploadProgress) => void
): Promise<{ success: boolean; fileMetadata?: FileMetadata; error?: string }> {
  try {
    // Validate file
    const validation = validateFile(file)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }

    // Check workspace file count
    const database = getFirebaseDatabase()
    const metadataRef = dbRef(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const metadataSnapshot = await get(metadataRef)
    
    if (metadataSnapshot.exists()) {
      const metadata = metadataSnapshot.val()
      if (metadata.fileCount >= FREE_TIER_LIMITS.MAX_FILES_PER_WORKSPACE) {
        return { success: false, error: ERROR_MESSAGES.FILE.MAX_FILES_REACHED }
      }
    }

    const storage = getFirebaseStorage()
    const fileId = generateUUID()
    const extension = getFileExtension(file.name)
    const storagePath = FIREBASE_PATHS.storagePath(workspaceId, fileId, extension)
    
    // Create storage reference
    const fileRef = storageRef(storage, storagePath)
    
    // Upload file with progress tracking
    const uploadTask = uploadBytesResumable(fileRef, file)

    return new Promise((resolve) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
          
          if (onProgress) {
            onProgress({
              fileId,
              fileName: file.name,
              progress,
              uploadedBytes: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
              status: "uploading",
            })
          }
        },
        (error) => {
          console.error("Upload error:", error)
          
          if (onProgress) {
            onProgress({
              fileId,
              fileName: file.name,
              progress: 0,
              uploadedBytes: 0,
              totalBytes: file.size,
              status: "error",
              error: error.message,
            })
          }
          
          resolve({ 
            success: false, 
            error: error.message || ERROR_MESSAGES.FILE.UPLOAD_FAILED 
          })
        },
        async () => {
          try {
            // Get download URL
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
            
            // Create file metadata
            const fileMetadata: FileMetadata = {
              id: fileId,
              workspaceId,
              name: file.name,
              size: file.size,
              mimeType: file.type,
              uploadedBy: userId,
              uploadedAt: Date.now(),
              storagePath,
              downloadURL,
            }
            
            // Save metadata to database
            const fileDbRef = dbRef(database, FIREBASE_PATHS.file(workspaceId, fileId))
            await set(fileDbRef, fileMetadata)
            
            // Increment workspace file count
            if (metadataSnapshot.exists()) {
              const metadata = metadataSnapshot.val()
              await update(metadataRef, {
                fileCount: (metadata.fileCount || 0) + 1,
                updatedAt: Date.now(),
              })
            }
            
            if (onProgress) {
              onProgress({
                fileId,
                fileName: file.name,
                progress: 100,
                uploadedBytes: file.size,
                totalBytes: file.size,
                status: "completed",
              })
            }
            
            resolve({ success: true, fileMetadata })
          } catch (error: any) {
            console.error("Post-upload error:", error)
            resolve({ success: false, error: error.message })
          }
        }
      )
    })
  } catch (error: any) {
    console.error("Upload file error:", error)
    return { success: false, error: error.message || ERROR_MESSAGES.FILE.UPLOAD_FAILED }
  }
}

// ============================================================================
// GET FILE
// ============================================================================

export async function getFile(
  workspaceId: string,
  fileId: string
): Promise<{ success: boolean; file?: FileMetadata; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const fileRef = dbRef(database, FIREBASE_PATHS.file(workspaceId, fileId))
    const snapshot = await get(fileRef)

    if (!snapshot.exists()) {
      return { success: false, error: "File not found" }
    }

    return { success: true, file: snapshot.val() }
  } catch (error: any) {
    console.error("Get file error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// DELETE FILE
// ============================================================================

export async function deleteFile(
  workspaceId: string,
  fileId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const storage = getFirebaseStorage()
    
    // Get file metadata
    const fileRef = dbRef(database, FIREBASE_PATHS.file(workspaceId, fileId))
    const snapshot = await get(fileRef)

    if (!snapshot.exists()) {
      return { success: false, error: "File not found" }
    }

    const fileMetadata = snapshot.val() as FileMetadata
    
    // Check if user has permission (uploader or workspace owner)
    const metadataRef = dbRef(database, FIREBASE_PATHS.workspaceMetadata(workspaceId))
    const workspaceSnapshot = await get(metadataRef)
    
    if (workspaceSnapshot.exists()) {
      const workspace = workspaceSnapshot.val()
      const isOwner = workspace.ownerId === userId
      const isUploader = fileMetadata.uploadedBy === userId

      if (!isOwner && !isUploader) {
        return { success: false, error: "Permission denied" }
      }
    }

    // Delete from storage
    const storageFileRef = storageRef(storage, fileMetadata.storagePath)
    await deleteObject(storageFileRef)

    // Delete metadata from database
    await remove(fileRef)

    // Decrement workspace file count
    if (workspaceSnapshot.exists()) {
      const workspace = workspaceSnapshot.val()
      await update(metadataRef, {
        fileCount: Math.max((workspace.fileCount || 1) - 1, 0),
        updatedAt: Date.now(),
      })
    }

    return { success: true }
  } catch (error: any) {
    console.error("Delete file error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// GET WORKSPACE FILES
// ============================================================================

export async function getWorkspaceFiles(
  workspaceId: string
): Promise<{ success: boolean; files?: FileMetadata[]; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const filesRef = dbRef(database, FIREBASE_PATHS.workspaceFiles(workspaceId))
    const snapshot = await get(filesRef)

    if (!snapshot.exists()) {
      return { success: true, files: [] }
    }

    const filesObj = snapshot.val()
    const files = Object.values(filesObj) as FileMetadata[]

    return { success: true, files }
  } catch (error: any) {
    console.error("Get workspace files error:", error)
    return { success: false, error: error.message }
  }
}

// ============================================================================
// LISTEN TO WORKSPACE FILES
// ============================================================================

export function listenToWorkspaceFiles(
  workspaceId: string,
  callback: (files: FileMetadata[]) => void
): () => void {
  const database = getFirebaseDatabase()
  const filesRef = dbRef(database, FIREBASE_PATHS.workspaceFiles(workspaceId))

  const listener = onValue(filesRef, (snapshot) => {
    if (snapshot.exists()) {
      const filesObj = snapshot.val()
      const files = Object.values(filesObj) as FileMetadata[]
      callback(files)
    } else {
      callback([])
    }
  })

  // Return cleanup function
  return () => {
    off(filesRef, "value", listener)
  }
}

// ============================================================================
// UPDATE FILE METADATA
// ============================================================================

export async function updateFileMetadata(
  workspaceId: string,
  fileId: string,
  updates: Partial<Pick<FileMetadata, "associatedTaskId">>
): Promise<{ success: boolean; error?: string }> {
  try {
    const database = getFirebaseDatabase()
    const fileRef = dbRef(database, FIREBASE_PATHS.file(workspaceId, fileId))
    
    await update(fileRef, updates)
    return { success: true }
  } catch (error: any) {
    console.error("Update file metadata error:", error)
    return { success: false, error: error.message }
  }
}
