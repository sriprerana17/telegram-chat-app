"use client"

import { useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { validateEmail } from "@/lib/utils/validation"
import { UserRole } from "@/lib/types"
import { FREE_TIER_LIMITS } from "@/lib/constants"

export function MemberManagement() {
  const { user } = useAuth()
  const { activeWorkspace, addMember, removeMember } = useWorkspace()
  const [inviteEmail, setInviteEmail] = useState("")
  const [isInviting, setIsInviting] = useState(false)
  const [error, setError] = useState("")
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null)

  if (!activeWorkspace || !user) {
    return null
  }

  const currentUserRole = activeWorkspace.members[user.uid]?.role
  const isOwner = currentUserRole === UserRole.OWNER
  const members = Object.values(activeWorkspace.members)
  const memberCount = members.length

  const handleInvite = async () => {
    setError("")

    // Validate email
    const validation = validateEmail(inviteEmail)
    if (!validation.isValid) {
      setError(validation.error || "Invalid email")
      return
    }

    // Check member limit
    if (memberCount >= FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE) {
      setError(`Free tier is limited to ${FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE} members`)
      return
    }

    setIsInviting(true)
    const result = await addMember(activeWorkspace.id, inviteEmail)
    setIsInviting(false)

    if (result.success) {
      toast.success("Member added successfully")
      setInviteEmail("")
    } else {
      setError(result.error || "Failed to add member")
      toast.error(result.error || "Failed to add member")
    }
  }

  const handleRemove = async (memberId: string) => {
    const result = await removeMember(activeWorkspace.id, memberId)

    if (result.success) {
      toast.success("Member removed")
      setRemovingMemberId(null)
    } else {
      toast.error(result.error || "Failed to remove member")
      setRemovingMemberId(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Members</CardTitle>
        <CardDescription>
          Manage who has access to this workspace (
          {memberCount}/{FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE} members)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Invite Section */}
        {isOwner && (
          <div className="space-y-2">
            <Label htmlFor="invite-email">Invite Member</Label>
            <div className="flex gap-2">
              <Input
                id="invite-email"
                type="email"
                placeholder="email@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                disabled={isInviting || memberCount >= FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE}
              />
              <Button
                onClick={handleInvite}
                disabled={isInviting || !inviteEmail || memberCount >= FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE}
              >
                {isInviting ? "Inviting..." : "Invite"}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            {memberCount >= FREE_TIER_LIMITS.MAX_MEMBERS_PER_WORKSPACE && (
              <p className="text-sm text-muted-foreground">
                Free tier limit reached. Remove a member to add another.
              </p>
            )}
          </div>
        )}

        {/* Members List */}
        <div className="space-y-3">
          <h3 className="font-medium text-sm">Current Members</h3>
          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member.userId}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {member.displayName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">
                      {member.displayName}
                      {member.userId === user.uid && (
                        <span className="text-muted-foreground ml-1">(You)</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.role === UserRole.OWNER ? (
                    <Badge variant="secondary">Owner</Badge>
                  ) : (
                    <Badge variant="outline">Member</Badge>
                  )}
                  {isOwner && member.role !== UserRole.OWNER && (
                    <>
                      <AlertDialog
                        open={removingMemberId === member.userId}
                        onOpenChange={(open) =>
                          setRemovingMemberId(open ? member.userId : null)
                        }
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRemovingMemberId(member.userId)}
                        >
                          Remove
                        </Button>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Member</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove {member.displayName} from
                              this workspace? They will lose access immediately.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleRemove(member.userId)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Remove Member
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
