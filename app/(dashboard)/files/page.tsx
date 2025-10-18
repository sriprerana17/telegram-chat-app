"use client"

import { FilesList } from "@/components/files/files-list"
import { UploadFileButton } from "@/components/files/upload-file-button"

export default function FilesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Files</h1>
          <p className="text-muted-foreground mt-1">
            Share and manage files with your team
          </p>
        </div>
        <UploadFileButton />
      </div>

      <FilesList />
    </div>
  )
}
