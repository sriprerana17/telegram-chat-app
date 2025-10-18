"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getAuth, signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { LogOut, User } from "lucide-react"

export function UserProfile() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    try {
      const auth = getAuth()
      await signOut(auth)
      router.push("/auth")
    } catch (error) {
      console.error("Error logging out:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="p-4 border-t border-border bg-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
          {(user.displayName || user.email).charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground truncate">{user.displayName || user.email}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
      </div>

      <div className="space-y-2">
        <Button variant="outline" className="w-full justify-start gap-2 bg-transparent" disabled>
          <User className="w-4 h-4" />
          Profile
        </Button>
        <Button variant="destructive" className="w-full justify-start gap-2" onClick={handleLogout} disabled={loading}>
          <LogOut className="w-4 h-4" />
          {loading ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  )
}
