// Type Definitions for Nexus Workspace
// Based on the design document specifications

// ============================================================================
// ENUMS
// ============================================================================

export enum TaskStatus {
  DRAFT = "draft",
  IN_PROGRESS = "in_progress",
  COMPLETE = "complete",
}

export enum TaskPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
}

export enum UserRole {
  OWNER = "owner",
  MEMBER = "member",
}

export enum UserStatus {
  ONLINE = "online",
  OFFLINE = "offline",
  AWAY = "away",
}

export enum FileType {
  PDF = "application/pdf",
  TEXT = "text/plain",
  PNG = "image/png",
  JPEG = "image/jpeg",
  GIF = "image/gif",
  CSV = "text/csv",
}

export enum NotificationType {
  TASK_ASSIGNMENT = "task_assignment",
  TASK_MENTION = "task_mention",
  TASK_DUE_SOON = "task_due_soon",
  WORKSPACE_INVITATION = "workspace_invitation",
  TASK_COMMENT = "task_comment",
  FILE_UPLOADED = "file_uploaded",
}

// ============================================================================
// USER MODELS
// ============================================================================

export interface User {
  uid: string
  email: string
  displayName: string
  avatar: string // Single uppercase character or URL
  createdAt: number // Timestamp
  lastSeen?: number // Timestamp
  status?: UserStatus
  workspaceIds?: string[] // Max 10 workspaces in Free tier
}

// ============================================================================
// WORKSPACE MODELS
// ============================================================================

export interface WorkspaceMetadata {
  id: string
  name: string
  ownerId: string
  createdAt: number // Timestamp
  updatedAt: number // Timestamp
  taskCount: number
  fileCount: number
  settings?: WorkspaceSettings
}

export interface WorkspaceSettings {
  theme?: "light" | "dark" | "system"
  defaultTaskPriority?: TaskPriority
  enableNotifications?: boolean
}

export interface WorkspaceMember {
  userId: string
  role: UserRole
  joinedAt: number // Timestamp
  invitedBy?: string
  lastActiveAt: number // Timestamp
  permissions?: Record<string, boolean>
}

export interface Workspace extends WorkspaceMetadata {
  members: Record<string, WorkspaceMember>
}

// ============================================================================
// TASK MODELS
// ============================================================================

export interface Task {
  id: string
  workspaceId: string
  title: string
  description?: string
  status: TaskStatus
  createdBy: string
  assignedTo?: string[]
  createdAt: number // Timestamp
  updatedAt: number // Timestamp
  completedAt?: number // Timestamp
  dueDate?: number // Timestamp
  priority?: TaskPriority
  attachments?: string[] // File IDs, max 5
  tags?: string[] // Max 10 tags
}

export interface TaskFilters {
  status?: TaskStatus | "all"
  assignee?: string | "me" | "unassigned" | "all"
  priority?: TaskPriority | "all"
  dueDate?: "overdue" | "today" | "week" | "none" | "all"
}

export interface TaskSortOption {
  field: "createdAt" | "updatedAt" | "dueDate" | "priority" | "title"
  order: "asc" | "desc"
}

// ============================================================================
// FILE MODELS
// ============================================================================

export interface FileMetadata {
  id: string
  workspaceId: string
  name: string
  size: number // Bytes, max 5,242,880 (5MB)
  mimeType: string
  uploadedBy: string
  uploadedAt: number // Timestamp
  storagePath: string // /workspaces/{workspaceId}/files/{fileId}
  downloadURL: string
  associatedTaskId?: string
  thumbnailURL?: string
}

export interface FileUploadProgress {
  fileId: string
  fileName: string
  progress: number // 0-100
  uploadedBytes: number
  totalBytes: number
  status: "uploading" | "completed" | "error" | "cancelled"
  error?: string
}

export interface FileFilters {
  fileType?: "all" | "image" | "document" | "other"
}

export interface FileSortOption {
  field: "uploadedAt" | "name" | "size"
  order: "asc" | "desc"
}

// ============================================================================
// NOTIFICATION MODELS
// ============================================================================

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  workspaceId: string
  message: string
  read: boolean
  createdAt: number // Timestamp
  taskId?: string
  fileId?: string
  senderId?: string
}

// ============================================================================
// FIREBASE DATA STRUCTURE TYPES
// ============================================================================

export interface FirebaseUser extends Omit<User, "createdAt" | "lastSeen"> {
  createdAt: number
  lastSeen?: number
}

export interface FirebaseWorkspace {
  metadata: WorkspaceMetadata
  members: Record<string, WorkspaceMember>
  tasks: Record<string, Task>
  files: Record<string, FileMetadata>
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface ValidationError {
  field: string
  message: string
}

export interface AuthResponse {
  user: User
  token?: string
}

// ============================================================================
// FORM TYPES
// ============================================================================

export interface SignUpFormData {
  email: string
  password: string
  displayName: string
}

export interface SignInFormData {
  email: string
  password: string
}

export interface TaskFormData {
  title: string
  description?: string
  assignedTo?: string[]
  dueDate?: number
  priority?: TaskPriority
  tags?: string[]
}

export interface WorkspaceFormData {
  name: string
}

// ============================================================================
// ANALYTICS EVENT TYPES
// ============================================================================

export interface AnalyticsEvent {
  workspace_created: {
    workspace_id: string
    user_id: string
  }
  task_created: {
    workspace_id: string
    user_id: string
    task_status: TaskStatus
  }
  task_completed: {
    workspace_id: string
    user_id: string
    time_to_complete: number // seconds
  }
  file_uploaded: {
    workspace_id: string
    user_id: string
    file_type: string
    file_size: number
  }
  user_invited: {
    workspace_id: string
    inviter_id: string
  }
  daily_active_users: {
    user_id: string
    workspace_id: string
  }
  session_duration: {
    user_id: string
    duration_seconds: number
  }
  feature_click: {
    element_id: string
    screen_name: string
  }
}

export type AnalyticsEventName = keyof AnalyticsEvent
export type AnalyticsEventParams<T extends AnalyticsEventName> = AnalyticsEvent[T]
