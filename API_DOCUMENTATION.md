# Nexus Workspace - API Documentation

## Overview

This document provides comprehensive documentation for all service layer APIs in the Nexus Workspace application.

## Table of Contents

- [Authentication Service](#authentication-service)
- [Workspace Service](#workspace-service)
- [Task Service](#task-service)
- [File Service](#file-service)
- [Analytics Service](#analytics-service)

---

## Authentication Service

Location: `lib/services/auth.service.ts`

### `signUp(data: SignUpFormData)`

Creates a new user account with email and password.

**Parameters:**
- `data.email` (string): User email address
- `data.password` (string): Password (min 8 characters with letters and numbers)
- `data.displayName` (string): User display name (2-50 characters)

**Returns:**
```typescript
{
  success: boolean
  user?: User
  error?: string
}
```

**Example:**
```typescript
const result = await signUp({
  email: "user@example.com",
  password: "Password123",
  displayName: "John Doe"
})

if (result.success) {
  console.log("User created:", result.user)
}
```

---

### `signIn(data: SignInFormData)`

Signs in an existing user.

**Parameters:**
- `data.email` (string): User email address
- `data.password` (string): User password

**Returns:**
```typescript
{
  success: boolean
  user?: FirebaseUser
  error?: string
}
```

**Example:**
```typescript
const result = await signIn({
  email: "user@example.com",
  password: "Password123"
})
```

---

### `signOutUser()`

Signs out the current user.

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `resetPassword(email: string)`

Sends a password reset email to the user.

**Parameters:**
- `email` (string): User email address

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `updateUserStatus(userId: string, status: UserStatus)`

Updates a user's online status.

**Parameters:**
- `userId` (string): User UID
- `status` (`"online"` | `"offline"` | `"away"`): New status

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

## Workspace Service

Location: `lib/services/workspace.service.ts`

### `createWorkspace(userId: string, workspaceName: string)`

Creates a new workspace.

**Parameters:**
- `userId` (string): Creator's user UID
- `workspaceName` (string): Workspace name (3-50 characters)

**Returns:**
```typescript
{
  success: boolean
  workspace?: Workspace
  error?: string
}
```

**Constraints:**
- Free tier: 1 owned workspace per user
- Name: 3-50 alphanumeric characters, spaces, and hyphens

**Example:**
```typescript
const result = await createWorkspace(userId, "My Team Workspace")
```

---

### `getWorkspace(workspaceId: string)`

Retrieves workspace data.

**Parameters:**
- `workspaceId` (string): Workspace ID

**Returns:**
```typescript
{
  success: boolean
  workspace?: Workspace
  error?: string
}
```

---

### `updateWorkspace(workspaceId: string, userId: string, updates: Partial<WorkspaceMetadata>)`

Updates workspace metadata (owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `userId` (string): User UID (must be owner)
- `updates` (object): Fields to update
  - `name?` (string): New workspace name

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `deleteWorkspace(workspaceId: string, userId: string)`

Deletes a workspace (owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `userId` (string): User UID (must be owner)

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `addWorkspaceMember(workspaceId: string, inviterId: string, inviteeEmail: string)`

Invites a user to the workspace (owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `inviterId` (string): Inviter's user UID (must be owner)
- `inviteeEmail` (string): Email of user to invite

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

**Constraints:**
- Maximum 5 members per workspace (free tier)
- Invitee must have an existing account
- Cannot invite already-existing members

---

### `removeWorkspaceMember(workspaceId: string, ownerId: string, memberId: string)`

Removes a member from the workspace (owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `ownerId` (string): Owner's user UID
- `memberId` (string): Member to remove

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `getUserWorkspaces(userId: string)`

Gets all workspaces the user is a member of.

**Parameters:**
- `userId` (string): User UID

**Returns:**
```typescript
{
  success: boolean
  workspaces?: Workspace[]
  error?: string
}
```

---

### `listenToWorkspace(workspaceId: string, callback: Function)`

Sets up real-time listener for workspace changes.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `callback` (function): Callback function receiving workspace data

**Returns:**
- Cleanup function to stop listening

**Example:**
```typescript
const unsubscribe = listenToWorkspace(workspaceId, (workspace) => {
  console.log("Workspace updated:", workspace)
})

// Later: unsubscribe()
```

---

## Task Service

Location: `lib/services/task.service.ts`

### `createTask(workspaceId: string, userId: string, data: TaskFormData)`

Creates a new task in a workspace.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `userId` (string): Creator's user UID
- `data` (object): Task data
  - `title` (string): Task title (1-200 characters) *required*
  - `description?` (string): Task description (max 2000 characters)
  - `assignedTo?` (string[]): Array of user UIDs
  - `dueDate?` (number): Due date timestamp
  - `priority?` (`"low"` | `"medium"` | `"high"`): Task priority
  - `tags?` (string[]): Task tags (max 10)

**Returns:**
```typescript
{
  success: boolean
  task?: Task
  error?: string
}
```

**Example:**
```typescript
const result = await createTask(workspaceId, userId, {
  title: "Implement authentication",
  description: "Add email/password auth",
  priority: "high",
  dueDate: Date.now() + 86400000, // Tomorrow
  assignedTo: [userId]
})
```

---

### `getTask(workspaceId: string, taskId: string)`

Retrieves a specific task.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID

**Returns:**
```typescript
{
  success: boolean
  task?: Task
  error?: string
}
```

---

### `updateTask(workspaceId: string, taskId: string, userId: string, updates: Partial<Task>)`

Updates task data.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID
- `userId` (string): User UID
- `updates` (object): Fields to update

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `updateTaskStatus(workspaceId: string, taskId: string, status: TaskStatus)`

Updates task status.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID
- `status` (`"draft"` | `"in_progress"` | `"complete"`): New status

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

**Example:**
```typescript
await updateTaskStatus(workspaceId, taskId, "complete")
```

---

### `deleteTask(workspaceId: string, taskId: string, userId: string)`

Deletes a task (creator or workspace owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID
- `userId` (string): User UID

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `getWorkspaceTasks(workspaceId: string)`

Gets all tasks in a workspace.

**Parameters:**
- `workspaceId` (string): Workspace ID

**Returns:**
```typescript
{
  success: boolean
  tasks?: Task[]
  error?: string
}
```

---

### `listenToWorkspaceTasks(workspaceId: string, callback: Function)`

Sets up real-time listener for workspace tasks.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `callback` (function): Callback function receiving tasks array

**Returns:**
- Cleanup function to stop listening

**Example:**
```typescript
const unsubscribe = listenToWorkspaceTasks(workspaceId, (tasks) => {
  console.log("Tasks updated:", tasks)
})
```

---

### `addTaskAttachment(workspaceId: string, taskId: string, fileId: string)`

Attaches a file to a task.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID
- `fileId` (string): File ID

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

**Constraints:**
- Maximum 5 attachments per task

---

### `removeTaskAttachment(workspaceId: string, taskId: string, fileId: string)`

Removes a file attachment from a task.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `taskId` (string): Task ID
- `fileId` (string): File ID to remove

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

## File Service

Location: `lib/services/file.service.ts`

### `uploadFile(workspaceId: string, userId: string, file: File, onProgress?: Function)`

Uploads a file to workspace storage.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `userId` (string): Uploader's user UID
- `file` (File): File object to upload
- `onProgress?` (function): Progress callback

**Returns:**
```typescript
{
  success: boolean
  fileMetadata?: FileMetadata
  error?: string
}
```

**Constraints:**
- Maximum file size: 5MB
- Allowed types: PDF, TXT, PNG, JPG, GIF, CSV
- Maximum 50 files per workspace (free tier)

**Example:**
```typescript
const result = await uploadFile(
  workspaceId,
  userId,
  fileInput.files[0],
  (progress) => {
    console.log(`Upload: ${progress.progress}%`)
  }
)
```

---

### `getFile(workspaceId: string, fileId: string)`

Retrieves file metadata.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `fileId` (string): File ID

**Returns:**
```typescript
{
  success: boolean
  file?: FileMetadata
  error?: string
}
```

---

### `deleteFile(workspaceId: string, fileId: string, userId: string)`

Deletes a file (uploader or workspace owner only).

**Parameters:**
- `workspaceId` (string): Workspace ID
- `fileId` (string): File ID
- `userId` (string): User UID

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

### `getWorkspaceFiles(workspaceId: string)`

Gets all files in a workspace.

**Parameters:**
- `workspaceId` (string): Workspace ID

**Returns:**
```typescript
{
  success: boolean
  files?: FileMetadata[]
  error?: string
}
```

---

### `listenToWorkspaceFiles(workspaceId: string, callback: Function)`

Sets up real-time listener for workspace files.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `callback` (function): Callback function receiving files array

**Returns:**
- Cleanup function to stop listening

---

### `updateFileMetadata(workspaceId: string, fileId: string, updates: Partial<FileMetadata>)`

Updates file metadata.

**Parameters:**
- `workspaceId` (string): Workspace ID
- `fileId` (string): File ID
- `updates` (object): Fields to update
  - `associatedTaskId?` (string): Link file to task

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

---

## Analytics Service

Location: `lib/services/analytics.service.ts`

### `trackWorkspaceCreated(workspaceId: string, userId: string)`

Tracks workspace creation event.

---

### `trackTaskCreated(workspaceId: string, userId: string, taskStatus: TaskStatus)`

Tracks task creation event.

---

### `trackTaskCompleted(workspaceId: string, userId: string, timeToComplete: number)`

Tracks task completion event.

**Parameters:**
- `timeToComplete` (number): Time in seconds from creation to completion

---

### `trackFileUploaded(workspaceId: string, userId: string, fileType: string, fileSize: number)`

Tracks file upload event.

---

### `trackUserInvited(workspaceId: string, inviterId: string)`

Tracks user invitation event.

---

### `setAnalyticsUserId(userId: string)`

Sets the current user ID for analytics.

---

### `setAnalyticsUserProperties(properties: object)`

Sets custom user properties.

**Parameters:**
- `properties.user_tier?` (string): User tier (e.g., "free")
- `properties.workspaces_owned_count?` (number): Number of owned workspaces
- `properties.workspaces_member_count?` (number): Number of workspaces user is member of
- `properties.account_age_days?` (number): Days since account creation
- `properties.tasks_created_total?` (number): Lifetime task count

**Example:**
```typescript
setAnalyticsUserProperties({
  user_tier: "free",
  workspaces_owned_count: 1,
  account_age_days: 30
})
```

---

## Error Handling

All service functions return a standardized response format:

```typescript
{
  success: boolean   // True if operation succeeded
  data?: any        // Returned data (varies by function)
  error?: string    // Error message if failed
}
```

Always check the `success` field before accessing data:

```typescript
const result = await someServiceFunction()

if (result.success) {
  // Use result.data or result.workspace, etc.
} else {
  // Handle error with result.error
  console.error(result.error)
}
```

---

## Real-time Listeners

Real-time listener functions return a cleanup function. Always call it when the component unmounts or the listener is no longer needed:

```typescript
useEffect(() => {
  const unsubscribe = listenToWorkspaceTasks(workspaceId, setTasks)
  
  return () => {
    unsubscribe() // Cleanup on unmount
  }
}, [workspaceId])
```

---

## Security & Permissions

### Workspace Operations
- **Create**: Any authenticated user (subject to tier limits)
- **Read**: Workspace members only
- **Update/Delete**: Workspace owner only
- **Add/Remove Members**: Workspace owner only

### Task Operations
- **Create/Read/Update**: Any workspace member
- **Delete**: Task creator or workspace owner

### File Operations
- **Upload/Read**: Any workspace member
- **Delete**: File uploader or workspace owner

---

## Rate Limits & Quotas (Free Tier)

| Resource | Limit |
|----------|-------|
| Owned Workspaces | 1 per user |
| Workspace Members | 5 per workspace |
| Files per Workspace | 50 |
| File Size | 5MB max |
| Storage per Workspace | 100MB |
| Tasks | Unlimited |
| Task Attachments | 5 per task |
| Task Tags | 10 per task |

---

## Next Steps

- Implement UI components that consume these services
- Add optimistic updates for better UX
- Implement error retry logic
- Add offline support with local caching
