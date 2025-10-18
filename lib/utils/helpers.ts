// Helper utilities for Nexus Workspace

import { AVATAR_COLORS } from "../constants"

// ============================================================================
// AVATAR GENERATION
// ============================================================================

export function generateAvatarInitial(displayName: string): string {
  return displayName.charAt(0).toUpperCase()
}

export function getAvatarColor(userId: string): string {
  // Generate consistent color based on userId
  const index = userId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

// ============================================================================
// DATE FORMATTING
// ============================================================================

export function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)
  
  if (seconds < 60) return "just now"
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`
  if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`
  if (months < 12) return `${months} month${months !== 1 ? "s" : ""} ago`
  return `${years} year${years !== 1 ? "s" : ""} ago`
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function isOverdue(dueDate: number): boolean {
  return dueDate < Date.now()
}

export function isDueToday(dueDate: number): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  return dueDate >= today.getTime() && dueDate < tomorrow.getTime()
}

export function isDueThisWeek(dueDate: number): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)
  
  return dueDate >= today.getTime() && dueDate < nextWeek.getTime()
}

// ============================================================================
// FILE SIZE FORMATTING
// ============================================================================

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// ============================================================================
// TEXT FORMATTING
// ============================================================================

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.substring(0, maxLength)}...`
}

export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// ============================================================================
// ID GENERATION
// ============================================================================

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// ============================================================================
// ARRAY UTILITIES
// ============================================================================

export function removeDuplicates<T>(array: T[]): T[] {
  return Array.from(new Set(array))
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = String(item[key])
    if (!result[groupKey]) {
      result[groupKey] = []
    }
    result[groupKey].push(item)
    return result
  }, {} as Record<string, T[]>)
}

// ============================================================================
// DEBOUNCE
// ============================================================================

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    timeoutId = setTimeout(() => {
      func(...args)
    }, delay)
  }
}

// ============================================================================
// FILE UTILITIES
// ============================================================================

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".")
  return lastDot === -1 ? "" : filename.substring(lastDot + 1)
}

export function getFileName(filepath: string): string {
  return filepath.split("/").pop() || filepath
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === "string") return error
  return "An unknown error occurred"
}

// ============================================================================
// SORTING
// ============================================================================

export function sortByField<T>(
  array: T[],
  field: keyof T,
  order: "asc" | "desc" = "asc"
): T[] {
  return [...array].sort((a, b) => {
    const aVal = a[field]
    const bVal = b[field]
    
    if (aVal < bVal) return order === "asc" ? -1 : 1
    if (aVal > bVal) return order === "asc" ? 1 : -1
    return 0
  })
}

// ============================================================================
// PRIORITY UTILITIES
// ============================================================================

export function getPriorityColor(priority: "low" | "medium" | "high"): string {
  const colors = {
    low: "bg-blue-500",
    medium: "bg-yellow-500",
    high: "bg-red-500",
  }
  return colors[priority] || "bg-gray-500"
}

export function getPriorityTextColor(priority: "low" | "medium" | "high"): string {
  const colors = {
    low: "text-blue-600",
    medium: "text-yellow-600",
    high: "text-red-600",
  }
  return colors[priority] || "text-gray-600"
}

// ============================================================================
// STATUS UTILITIES
// ============================================================================

export function getStatusColor(status: "draft" | "in_progress" | "complete"): string {
  const colors = {
    draft: "bg-gray-500",
    in_progress: "bg-blue-500",
    complete: "bg-green-500",
  }
  return colors[status] || "bg-gray-500"
}

export function getStatusLabel(status: "draft" | "in_progress" | "complete"): string {
  const labels = {
    draft: "Draft",
    in_progress: "In Progress",
    complete: "Complete",
  }
  return labels[status] || status
}
