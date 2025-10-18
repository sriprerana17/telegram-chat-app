"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { validateWorkspaceName } from "@/lib/utils/validation"
import { UserRole } from "@/lib/types"

export function WorkspaceSettings() {
  const { user } = useAuth()
  const { activeWorkspace, updateWorkspace, deleteWorkspace } = useWorkspace()
  const router = useRouter()
  const [name, setName] = useState(activeWorkspace?.metadata.name || "")
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState("")

  if (!activeWorkspace || !user) {
    return null
  }

  const currentUserRole = activeWorkspace.members[user.uid]?.role
  const isOwner = currentUserRole === UserRole.OWNER

  const handleUpdateName = async () => {
    setError("")

    const validation = validateWorkspaceName(name)
    if (!validation.isValid) {
      setError(validation.error || "Invalid workspace name")
      return
    }

    setIsSaving(true)
    const result = await updateWorkspace(activeWorkspace.id, { name })
    setIsSaving(false)

    if (result.success) {
      toast.success("Workspace name updated")
      setIsEditing(false)
    } else {
      setError(result.error || "Failed to update workspace")
      toast.error(result.error || "Failed to update workspace")
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    const result = await deleteWorkspace(activeWorkspace.id)
    setIsDeleting(false)

    if (result.success) {
      toast.success("Workspace deleted")
      router.push("/")
    } else {
      toast.error(result.error || "Failed to delete workspace")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace Settings</CardTitle>
        <CardDescription>
          Manage your workspace name and settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="workspace-name">Workspace Name</Label>
          <div className="flex gap-2">
            <Input
              id="workspace-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing || isSaving || !isOwner}
              placeholder="Workspace name"
            />
            {isOwner && (
              <>
                {!isEditing ? (
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={handleUpdateName}
                      disabled={isSaving || name === activeWorkspace.metadata.name}
                    >
                      {isSaving ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setName(activeWorkspace.metadata.name)
                        setIsEditing(false)
                        setError("")
                      }}
                      disabled={isSaving}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          {!isOwner && (
            <p className="text-sm text-muted-foreground">
              Only the workspace owner can edit settings
            </p>
          )}
        </div>

        {isOwner && (
          <div className="pt-4 border-t">
            <div className="space-y-2">
              <h3 className="font-medium text-destructive">Danger Zone</h3>
              <p className="text-sm text-muted-foreground">
                Once you delete a workspace, there is no going back. Please be certain.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isDeleting}>
                    Delete Workspace
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the
                      workspace "{activeWorkspace.metadata.name}" and remove all
                      associated data including tasks and files.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting ? "Deleting..." : "Delete Workspace"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
