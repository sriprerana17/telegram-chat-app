"use client"

import { useWorkspace } from "@/lib/contexts/workspace-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function TeamMembersList() {
  const { activeWorkspace } = useWorkspace()

  if (!activeWorkspace) {
    return null
  }

  const members = Object.values(activeWorkspace.members)

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">
        Team Members ({members.length})
      </h3>
      <div className="space-y-2">
        {members.map((member) => (
          <div key={member.userId} className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {member.displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {member.displayName}
              </p>
              {member.role === "owner" && (
                <Badge variant="secondary" className="text-xs">
                  Owner
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
