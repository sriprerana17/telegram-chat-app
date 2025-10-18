"use client"

import { WorkspaceSettings } from "@/components/settings/workspace-settings"
import { MemberManagement } from "@/components/settings/member-management"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your workspace settings and members
        </p>
      </div>

      <div className="space-y-6">
        <WorkspaceSettings />
        <MemberManagement />
      </div>
    </div>
  )
}
