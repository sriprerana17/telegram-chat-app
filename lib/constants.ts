// Constants for Nexus Workspace application

// ============================================================================
// TIER LIMITS
// ============================================================================

export const FREE_TIER_LIMITS = {
  MAX_WORKSPACES_OWNED: 1,
  MAX_WORKSPACE_MEMBERS: 5,
  MAX_FILES_PER_WORKSPACE: 50,
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5MB
  MAX_FILE_SIZE_MB: 5,
  MAX_STORAGE_MB: 100,
  MAX_WORKSPACES_JOINED: 10,
} as const

// ============================================================================
// VALIDATION RULES
// ============================================================================

export const VALIDATION_RULES = {
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    ERROR: "Please enter a valid email address",
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    PATTERN: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
    ERROR: "Password must be at least 8 characters with letters and numbers",
  },
  DISPLAY_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    PATTERN: /^.{2,50}$/,
    ERROR: "Display name must be between 2 and 50 characters",
  },
  WORKSPACE_NAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z0-9\s-]{3,50}$/,
    ERROR: "Workspace name must be 3-50 characters (alphanumeric, spaces, hyphens)",
  },
  TASK_TITLE: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 200,
    ERROR: "Task title must be 1-200 characters",
  },
  TASK_DESCRIPTION: {
    MAX_LENGTH: 2000,
    ERROR: "Task description must not exceed 2000 characters",
  },
  TAGS: {
    MAX_COUNT: 10,
    ERROR: "Maximum 10 tags allowed",
  },
  ATTACHMENTS: {
    MAX_COUNT: 5,
    ERROR: "Maximum 5 file attachments per task",
  },
} as const

// ============================================================================
// ALLOWED FILE TYPES
// ============================================================================

export const ALLOWED_FILE_TYPES = {
  "application/pdf": { extension: ".pdf", category: "document" },
  "text/plain": { extension: ".txt", category: "document" },
  "image/png": { extension: ".png", category: "image" },
  "image/jpeg": { extension: ".jpg", category: "image" },
  "image/gif": { extension: ".gif", category: "image" },
  "text/csv": { extension: ".csv", category: "document" },
} as const

export const ALLOWED_MIME_TYPES = Object.keys(ALLOWED_FILE_TYPES)

export const FILE_TYPE_ICONS = {
  "application/pdf": "FileText",
  "text/plain": "FileText",
  "image/png": "Image",
  "image/jpeg": "Image",
  "image/gif": "Image",
  "text/csv": "Table",
} as const

// ============================================================================
// REAL-TIME SYNC
// ============================================================================

export const REALTIME_CONFIG = {
  UPDATE_LATENCY_TARGET_MS: 500,
  DEBOUNCE_DELAY_MS: 500,
  PAGINATION_LIMIT: 50,
  CACHE_TTL_MS: 5 * 60 * 1000, // 5 minutes
} as const

// ============================================================================
// UI CONSTANTS
// ============================================================================

export const BREAKPOINTS = {
  MOBILE: 640,
  TABLET: 1024,
  DESKTOP: 1280,
} as const

export const AVATAR_COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-teal-500",
] as const

// ============================================================================
// ROUTES
// ============================================================================

export const ROUTES = {
  HOME: "/",
  AUTH: "/auth",
  TASKS: "/",
  FILES: "/files",
  SETTINGS: "/settings",
} as const

// ============================================================================
// LOCAL STORAGE KEYS
// ============================================================================

export const STORAGE_KEYS = {
  THEME: "nexus-theme",
  ACTIVE_WORKSPACE: "nexus-active-workspace",
  USER_PREFERENCES: "nexus-user-preferences",
} as const

// ============================================================================
// FIREBASE PATHS
// ============================================================================

export const FIREBASE_PATHS = {
  USERS: "users",
  WORKSPACES: "workspaces",
  NOTIFICATIONS: "notifications",
  
  // Workspace sub-paths
  workspaceMetadata: (workspaceId: string) => `workspaces/${workspaceId}/metadata`,
  workspaceMembers: (workspaceId: string) => `workspaces/${workspaceId}/members`,
  workspaceTasks: (workspaceId: string) => `workspaces/${workspaceId}/tasks`,
  workspaceFiles: (workspaceId: string) => `workspaces/${workspaceId}/files`,
  
  // Specific item paths
  user: (userId: string) => `users/${userId}`,
  workspace: (workspaceId: string) => `workspaces/${workspaceId}`,
  task: (workspaceId: string, taskId: string) => `workspaces/${workspaceId}/tasks/${taskId}`,
  file: (workspaceId: string, fileId: string) => `workspaces/${workspaceId}/files/${fileId}`,
  notification: (userId: string, notificationId: string) => `notifications/${userId}/${notificationId}`,
  
  // Storage paths
  storagePath: (workspaceId: string, fileId: string, extension: string) => 
    `/workspaces/${workspaceId}/files/${fileId}.${extension}`,
  thumbnailPath: (workspaceId: string, fileId: string, extension: string) => 
    `/workspaces/${workspaceId}/thumbnails/${fileId}_thumb.${extension}`,
} as const

// ============================================================================
// ERROR MESSAGES
// ============================================================================

export const ERROR_MESSAGES = {
  AUTH: {
    INVALID_EMAIL: "Invalid email address",
    WEAK_PASSWORD: "Password is too weak",
    EMAIL_IN_USE: "Email already in use",
    INVALID_CREDENTIALS: "Invalid email or password",
    USER_NOT_FOUND: "User not found",
    NETWORK_ERROR: "Network error. Please check your connection",
    UNKNOWN: "An unknown error occurred. Please try again",
  },
  WORKSPACE: {
    MAX_LIMIT: "You've reached the maximum number of workspaces for free tier",
    NAME_REQUIRED: "Workspace name is required",
    MEMBER_LIMIT: "Maximum 5 members allowed in free tier",
    USER_NOT_FOUND: "User not registered. They must create an account first",
    ALREADY_MEMBER: "User is already a member of this workspace",
    NOT_OWNER: "Only workspace owner can perform this action",
  },
  TASK: {
    TITLE_REQUIRED: "Task title is required",
    WORKSPACE_REQUIRED: "Must select a workspace",
    CREATE_FAILED: "Failed to create task. Please try again",
    UPDATE_FAILED: "Failed to update task. Please try again",
    DELETE_FAILED: "Failed to delete task. Please try again",
  },
  FILE: {
    SIZE_EXCEEDED: "File size must not exceed 5MB",
    INVALID_TYPE: "File type not allowed",
    UPLOAD_FAILED: "File upload failed. Please try again",
    WORKSPACE_QUOTA: "Workspace storage quota exceeded",
    MAX_FILES_REACHED: "Maximum 50 files per workspace",
  },
} as const

// ============================================================================
// SUCCESS MESSAGES
// ============================================================================

export const SUCCESS_MESSAGES = {
  AUTH: {
    SIGNED_IN: "Successfully signed in",
    SIGNED_UP: "Account created successfully",
    SIGNED_OUT: "Successfully signed out",
  },
  WORKSPACE: {
    CREATED: "Workspace created successfully",
    UPDATED: "Workspace updated successfully",
    DELETED: "Workspace deleted successfully",
    MEMBER_ADDED: "Member invited successfully",
    MEMBER_REMOVED: "Member removed successfully",
  },
  TASK: {
    CREATED: "Task created successfully",
    UPDATED: "Task updated successfully",
    DELETED: "Task deleted successfully",
    STATUS_CHANGED: "Task status updated",
  },
  FILE: {
    UPLOADED: "File uploaded successfully",
    DELETED: "File deleted successfully",
  },
} as const
