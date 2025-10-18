// Validation utilities for Nexus Workspace

import { VALIDATION_RULES, ALLOWED_MIME_TYPES, FREE_TIER_LIMITS } from "../constants"
import type { SignUpFormData, SignInFormData, TaskFormData, WorkspaceFormData } from "../types"

// ============================================================================
// EMAIL VALIDATION
// ============================================================================

export function validateEmail(email: string): { valid: boolean; error?: string } {
  if (!email) {
    return { valid: false, error: "Email is required" }
  }
  if (!VALIDATION_RULES.EMAIL.PATTERN.test(email)) {
    return { valid: false, error: VALIDATION_RULES.EMAIL.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// PASSWORD VALIDATION
// ============================================================================

export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password) {
    return { valid: false, error: "Password is required" }
  }
  if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
    return { valid: false, error: VALIDATION_RULES.PASSWORD.ERROR }
  }
  if (!VALIDATION_RULES.PASSWORD.PATTERN.test(password)) {
    return { valid: false, error: VALIDATION_RULES.PASSWORD.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// DISPLAY NAME VALIDATION
// ============================================================================

export function validateDisplayName(displayName: string): { valid: boolean; error?: string } {
  if (!displayName) {
    return { valid: false, error: "Display name is required" }
  }
  if (!VALIDATION_RULES.DISPLAY_NAME.PATTERN.test(displayName)) {
    return { valid: false, error: VALIDATION_RULES.DISPLAY_NAME.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// WORKSPACE NAME VALIDATION
// ============================================================================

export function validateWorkspaceName(name: string): { valid: boolean; error?: string } {
  if (!name) {
    return { valid: false, error: "Workspace name is required" }
  }
  if (!VALIDATION_RULES.WORKSPACE_NAME.PATTERN.test(name)) {
    return { valid: false, error: VALIDATION_RULES.WORKSPACE_NAME.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// TASK TITLE VALIDATION
// ============================================================================

export function validateTaskTitle(title: string): { valid: boolean; error?: string } {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: "Task title is required" }
  }
  if (title.length > VALIDATION_RULES.TASK_TITLE.MAX_LENGTH) {
    return { valid: false, error: VALIDATION_RULES.TASK_TITLE.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// TASK DESCRIPTION VALIDATION
// ============================================================================

export function validateTaskDescription(description: string): { valid: boolean; error?: string } {
  if (description && description.length > VALIDATION_RULES.TASK_DESCRIPTION.MAX_LENGTH) {
    return { valid: false, error: VALIDATION_RULES.TASK_DESCRIPTION.ERROR }
  }
  return { valid: true }
}

// ============================================================================
// FILE VALIDATION
// ============================================================================

export function validateFile(file: File): { valid: boolean; error?: string } {
  // Check file size
  if (file.size > FREE_TIER_LIMITS.MAX_FILE_SIZE_BYTES) {
    return { 
      valid: false, 
      error: `File size must not exceed ${FREE_TIER_LIMITS.MAX_FILE_SIZE_MB}MB` 
    }
  }
  
  // Check file type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { 
      valid: false, 
      error: "File type not allowed. Allowed types: PDF, TXT, PNG, JPG, GIF, CSV" 
    }
  }
  
  return { valid: true }
}

// ============================================================================
// FORM VALIDATION
// ============================================================================

export function validateSignUpForm(data: SignUpFormData): { 
  valid: boolean
  errors: Partial<Record<keyof SignUpFormData, string>> 
} {
  const errors: Partial<Record<keyof SignUpFormData, string>> = {}
  
  const emailValidation = validateEmail(data.email)
  if (!emailValidation.valid) {
    errors.email = emailValidation.error
  }
  
  const passwordValidation = validatePassword(data.password)
  if (!passwordValidation.valid) {
    errors.password = passwordValidation.error
  }
  
  const displayNameValidation = validateDisplayName(data.displayName)
  if (!displayNameValidation.valid) {
    errors.displayName = displayNameValidation.error
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateSignInForm(data: SignInFormData): { 
  valid: boolean
  errors: Partial<Record<keyof SignInFormData, string>> 
} {
  const errors: Partial<Record<keyof SignInFormData, string>> = {}
  
  const emailValidation = validateEmail(data.email)
  if (!emailValidation.valid) {
    errors.email = emailValidation.error
  }
  
  const passwordValidation = validatePassword(data.password)
  if (!passwordValidation.valid) {
    errors.password = passwordValidation.error
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateTaskForm(data: TaskFormData): { 
  valid: boolean
  errors: Partial<Record<keyof TaskFormData, string>> 
} {
  const errors: Partial<Record<keyof TaskFormData, string>> = {}
  
  const titleValidation = validateTaskTitle(data.title)
  if (!titleValidation.valid) {
    errors.title = titleValidation.error
  }
  
  if (data.description) {
    const descriptionValidation = validateTaskDescription(data.description)
    if (!descriptionValidation.valid) {
      errors.description = descriptionValidation.error
    }
  }
  
  if (data.tags && data.tags.length > VALIDATION_RULES.TAGS.MAX_COUNT) {
    errors.tags = VALIDATION_RULES.TAGS.ERROR
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateWorkspaceForm(data: WorkspaceFormData): { 
  valid: boolean
  errors: Partial<Record<keyof WorkspaceFormData, string>> 
} {
  const errors: Partial<Record<keyof WorkspaceFormData, string>> = {}
  
  const nameValidation = validateWorkspaceName(data.name)
  if (!nameValidation.valid) {
    errors.name = nameValidation.error
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
