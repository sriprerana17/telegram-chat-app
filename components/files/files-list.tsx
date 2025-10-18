"use client"

import { useState, useMemo } from "react"
import { useFiles } from "@/lib/hooks/use-files"
import { useWorkspace } from "@/lib/contexts/workspace-context"
import { FileCard } from "./file-card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { FileType } from "@/lib/types"

type SortOption = "date" | "name" | "size"

export function FilesList() {
  const { files, loading } = useFiles()
  const { activeWorkspace } = useWorkspace()
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState<FileType | "all">("all")
  const [sortBy, setSortBy] = useState<SortOption>("date")

  // Filter and sort files
  const filteredAndSortedFiles = useMemo(() => {
    let filtered = files

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter((file) =>
        file.name.toLowerCase().includes(query)
      )
    }

    // Type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter((file) => file.type === typeFilter)
    }

    // Sort
    const sorted = [...filtered]
    if (sortBy === "date") {
      sorted.sort((a, b) => b.uploadedAt - a.uploadedAt)
    } else if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortBy === "size") {
      sorted.sort((a, b) => b.size - a.size)
    }

    return sorted
  }, [files, searchQuery, typeFilter, sortBy])

  if (!activeWorkspace) {
    return null
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border border-dashed rounded-lg">
        <div className="text-center">
          <div className="bg-muted/50 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 text-muted-foreground"
            >
              <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
              <polyline points="13 2 13 9 20 9" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-1">No files yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Upload your first file to share with your team
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={typeFilter}
            onValueChange={(value) => setTypeFilter(value as FileType | "all")}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value={FileType.IMAGE}>Images</SelectItem>
              <SelectItem value={FileType.DOCUMENT}>Documents</SelectItem>
              <SelectItem value={FileType.VIDEO}>Videos</SelectItem>
              <SelectItem value={FileType.AUDIO}>Audio</SelectItem>
              <SelectItem value={FileType.OTHER}>Other</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(value) => setSortBy(value as SortOption)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">By Date</SelectItem>
              <SelectItem value="name">By Name</SelectItem>
              <SelectItem value="size">By Size</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* File Grid */}
      {filteredAndSortedFiles.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No files match your filters</p>
          <Button
            variant="link"
            onClick={() => {
              setSearchQuery("")
              setTypeFilter("all")
            }}
            className="mt-2"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSortedFiles.map((file) => (
            <FileCard key={file.id} file={file} />
          ))}
        </div>
      )}
    </div>
  )
}
