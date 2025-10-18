"use client"

import { useState } from "react"
import { ChatWindow } from "@/components/chat-window"
import { Sidebar } from "@/components/sidebar"
import { ProtectedRoute } from "@/components/protected-route"

export default function Home() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar selectedConversation={selectedConversation} onSelectConversation={setSelectedConversation} />
        {selectedConversation ? (
          <ChatWindow conversationId={selectedConversation} />
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center bg-background">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Select a conversation</h2>
              <p className="text-muted-foreground">Choose a chat from the sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}
