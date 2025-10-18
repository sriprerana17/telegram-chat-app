"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import {
  getFirestore,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  type Timestamp,
  doc,
} from "firebase/firestore"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, Phone, Video, MoreVertical, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"

interface Message {
  id: string
  senderId: string
  senderName: string
  senderAvatar: string
  text: string
  timestamp: Timestamp
}

interface ChatWindowProps {
  conversationId: string
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [conversationName, setConversationName] = useState("")
  const [messageInput, setMessageInput] = useState("")
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const db = getFirestore()
    const messagesRef = collection(db, "conversations", conversationId, "messages")
    const q = query(messagesRef, orderBy("timestamp", "asc"))

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Message[]
      setMessages(data)
      setLoading(false)

      // Auto-scroll to bottom
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
      }, 0)
    })

    return () => unsubscribe()
  }, [conversationId])

  useEffect(() => {
    const db = getFirestore()
    const conversationRef = doc(db, "conversations", conversationId)

    const unsubscribe = onSnapshot(conversationRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data()
        setConversationName(data.name)
      }
    })

    return () => unsubscribe()
  }, [conversationId])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageInput.trim() || !user) return

    setSending(true)
    try {
      const db = getFirestore()
      const messagesRef = collection(db, "conversations", conversationId, "messages")

      await addDoc(messagesRef, {
        conversationId,
        senderId: user.uid,
        senderName: user.displayName || user.email,
        senderAvatar: (user.displayName || user.email).charAt(0).toUpperCase(),
        text: messageInput,
        timestamp: serverTimestamp(),
      })

      setMessageInput("")
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSending(false)
    }
  }

  function formatTime(timestamp: Timestamp) {
    const date = timestamp.toDate()
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Button size="icon" variant="ghost" className="md:hidden hover:bg-muted">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
            {conversationName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-semibold text-foreground text-balance">{conversationName}</h2>
            <p className="text-xs text-muted-foreground">Active now</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="hover:bg-muted">
            <Phone className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" className="hover:bg-muted">
            <Video className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" className="hover:bg-muted">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground text-sm">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground text-sm">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isCurrentUser = message.senderId === user?.uid
              const showAvatar = index === 0 || messages[index - 1]?.senderId !== message.senderId

              return (
                <div
                  key={message.id}
                  className={`flex gap-2 animate-in fade-in slide-in-from-bottom-2 ${
                    isCurrentUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isCurrentUser && (
                    <div className="flex-shrink-0">
                      {showAvatar ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                          {message.senderAvatar}
                        </div>
                      ) : (
                        <div className="w-8 h-8" />
                      )}
                    </div>
                  )}
                  <div className={`flex flex-col ${isCurrentUser ? "items-end" : "items-start"}`}>
                    {!isCurrentUser && showAvatar && (
                      <span className="text-xs font-semibold text-foreground mb-1 px-2">{message.senderName}</span>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2 max-w-xs break-words shadow-sm ${
                        isCurrentUser
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-muted text-foreground rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.text}</p>
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 px-2">{formatTime(message.timestamp)}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="bg-card border-t border-border p-4 shadow-lg">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            placeholder="Type a message..."
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            disabled={sending}
            className="flex-1 rounded-full bg-muted border-0 focus-visible:ring-2 focus-visible:ring-primary"
          />
          <Button
            type="submit"
            size="icon"
            disabled={sending || !messageInput.trim()}
            className="bg-primary hover:bg-primary/90 rounded-full shadow-md disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  )
}
