// Firebase Analytics Service Layer
// Handles analytics event tracking and user properties

import { logEvent, setUserProperties, setUserId } from "firebase/analytics"
import { getFirebaseAnalytics } from "../firebase"
import type { AnalyticsEventName, AnalyticsEventParams } from "../types"

// ============================================================================
// TRACK EVENT
// ============================================================================

export function trackEvent<T extends AnalyticsEventName>(
  eventName: T,
  params: AnalyticsEventParams<T>
): void {
  try {
    const analytics = getFirebaseAnalytics()
    
    if (!analytics) {
      console.warn("Analytics not available (likely server-side)")
      return
    }

    logEvent(analytics, eventName, params as any)
  } catch (error) {
    console.error("Analytics track event error:", error)
  }
}

// ============================================================================
// WORKSPACE EVENTS
// ============================================================================

export function trackWorkspaceCreated(workspaceId: string, userId: string): void {
  trackEvent("workspace_created", {
    workspace_id: workspaceId,
    user_id: userId,
  })
}

// ============================================================================
// TASK EVENTS
// ============================================================================

export function trackTaskCreated(
  workspaceId: string,
  userId: string,
  taskStatus: "draft" | "in_progress" | "complete"
): void {
  trackEvent("task_created", {
    workspace_id: workspaceId,
    user_id: userId,
    task_status: taskStatus,
  })
}

export function trackTaskCompleted(
  workspaceId: string,
  userId: string,
  timeToComplete: number
): void {
  trackEvent("task_completed", {
    workspace_id: workspaceId,
    user_id: userId,
    time_to_complete: timeToComplete,
  })
}

// ============================================================================
// FILE EVENTS
// ============================================================================

export function trackFileUploaded(
  workspaceId: string,
  userId: string,
  fileType: string,
  fileSize: number
): void {
  trackEvent("file_uploaded", {
    workspace_id: workspaceId,
    user_id: userId,
    file_type: fileType,
    file_size: fileSize,
  })
}

// ============================================================================
// USER EVENTS
// ============================================================================

export function trackUserInvited(workspaceId: string, inviterId: string): void {
  trackEvent("user_invited", {
    workspace_id: workspaceId,
    inviter_id: inviterId,
  })
}

export function trackDailyActiveUser(userId: string, workspaceId: string): void {
  trackEvent("daily_active_users", {
    user_id: userId,
    workspace_id: workspaceId,
  })
}

export function trackSessionDuration(userId: string, durationSeconds: number): void {
  trackEvent("session_duration", {
    user_id: userId,
    duration_seconds: durationSeconds,
  })
}

export function trackFeatureClick(elementId: string, screenName: string): void {
  trackEvent("feature_click", {
    element_id: elementId,
    screen_name: screenName,
  })
}

// ============================================================================
// USER PROPERTIES
// ============================================================================

export function setAnalyticsUserId(userId: string): void {
  try {
    const analytics = getFirebaseAnalytics()
    
    if (!analytics) {
      return
    }

    setUserId(analytics, userId)
  } catch (error) {
    console.error("Set analytics user ID error:", error)
  }
}

export function setAnalyticsUserProperties(properties: {
  user_tier?: string
  workspaces_owned_count?: number
  workspaces_member_count?: number
  account_age_days?: number
  tasks_created_total?: number
}): void {
  try {
    const analytics = getFirebaseAnalytics()
    
    if (!analytics) {
      return
    }

    setUserProperties(analytics, properties as any)
  } catch (error) {
    console.error("Set analytics user properties error:", error)
  }
}

// ============================================================================
// HELPER: CALCULATE ACCOUNT AGE
// ============================================================================

export function calculateAccountAgeDays(createdAt: number): number {
  const now = Date.now()
  const diffMs = now - createdAt
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return diffDays
}
