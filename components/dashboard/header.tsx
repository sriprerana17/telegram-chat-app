"use client"

import { useWorkspace } from "@/lib/contexts/workspace-context"
import { Badge } from "@/components/ui/badge"

export function DashboardHeader() {
  const { activeWorkspace } = useWorkspace()

  if (!activeWorkspace) {
    return null
  }

  return (
    <header className="border-b bg-card px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">{activeWorkspace.metadata.name}</h2>
          <Badge variant="secondary" className="text-xs">
            {Object.keys(activeWorkspace.members).length} members
          </Badge>
        </div>
      </div>
    </header>
  )
}
