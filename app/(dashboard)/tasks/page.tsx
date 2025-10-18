"use client"

import { TasksList } from "@/components/tasks/tasks-list"
import { CreateTaskButton } from "@/components/tasks/create-task-button"

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your team's tasks
          </p>
        </div>
        <CreateTaskButton />
      </div>

      <TasksList />
    </div>
  )
}
