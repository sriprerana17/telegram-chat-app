"use client"

import { useState } from "react"
import { useTasks } from "@/lib/hooks/use-tasks"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import type { Task } from "@/lib/types"
import { TaskStatus, TaskPriority } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "@/lib/utils/helpers"

interface TaskItemProps {
  task: Task
}

export function TaskItem({ task }: TaskItemProps) {
  const { toggleTaskStatus, deleteTask } = useTasks()
  const { activeWorkspace } = useWorkspace()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleToggleStatus = async () => {
    await toggleTaskStatus(task.id)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    await deleteTask(task.id)
    setIsDeleting(false)
    setShowDeleteDialog(false)
  }

  const isComplete = task.status === TaskStatus.COMPLETE
  const assignee = task.assignedTo?.[0]
    ? activeWorkspace?.members[task.assignedTo[0]]
    : null

  const priorityColors = {
    [TaskPriority.LOW]: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    [TaskPriority.MEDIUM]: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    [TaskPriority.HIGH]: "bg-red-500/10 text-red-700 dark:text-red-400",
  }

  const statusLabels = {
    [TaskStatus.DRAFT]: "Draft",
    [TaskStatus.IN_PROGRESS]: "In Progress",
    [TaskStatus.COMPLETE]: "Complete",
  }

  return (
    <>
      <Card className={cn(
        "p-4 transition-all hover:shadow-md",
        isComplete && "opacity-60"
      )}>
        <div className=\"flex items-start gap-3\">
          {/* Checkbox */}
          <Checkbox
            checked={isComplete}
            onCheckedChange={handleToggleStatus}
            className=\"mt-1\"
          />

          {/* Content */}
          <div className=\"flex-1 min-w-0\">
            <div className=\"flex items-start justify-between gap-2\">
              <h3 className={cn(
                \"font-medium text-sm\",
                isComplete && \"line-through text-muted-foreground\"
              )}>
                {task.title}
              </h3>
              
              {/* Actions Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant=\"ghost\" size=\"icon-sm\" className=\"shrink-0\">
                    <svg
                      xmlns=\"http://www.w3.org/2000/svg\"
                      viewBox=\"0 0 24 24\"
                      fill=\"none\"
                      stroke=\"currentColor\"
                      strokeWidth=\"2\"
                      strokeLinecap=\"round\"
                      strokeLinejoin=\"round\"
                      className=\"h-4 w-4\"
                    >
                      <circle cx=\"12\" cy=\"12\" r=\"1\" />
                      <circle cx=\"12\" cy=\"5\" r=\"1\" />
                      <circle cx=\"12\" cy=\"19\" r=\"1\" />
                    </svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align=\"end\">
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant=\"destructive\"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {task.description && (
              <p className=\"text-sm text-muted-foreground mt-1 line-clamp-2\">
                {task.description}
              </p>
            )}

            {/* Badges */}
            <div className=\"flex items-center gap-2 mt-3 flex-wrap\">
              <Badge variant=\"outline\" className=\"text-xs\">
                {statusLabels[task.status]}
              </Badge>

              {task.priority && (
                <Badge
                  className={cn(\"text-xs border-0\", priorityColors[task.priority])}
                >
                  {task.priority}
                </Badge>
              )}

              {assignee && (
                <Badge variant=\"secondary\" className=\"text-xs\">
                  {assignee.displayName}
                </Badge>
              )}

              <span className=\"text-xs text-muted-foreground ml-auto\">
                {formatDistanceToNow(task.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete \"{task.title}\"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className=\"bg-destructive text-destructive-foreground hover:bg-destructive/90\"
            >
              {isDeleting ? \"Deleting...\" : \"Delete\"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
