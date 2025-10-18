"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CreateTaskDialog } from "./create-task-dialog"

export function CreateTaskButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 mr-2"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Create Task
      </Button>
      <CreateTaskDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
