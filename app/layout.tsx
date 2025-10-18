import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/lib/auth-context"
import { WorkspaceProvider } from "@/lib/contexts/workspace-context"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Nexus Workspace - Real-time Collaboration Platform",
  description: "Collaborative workspace for teams with real-time tasks and file management",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        <AuthProvider>
          <WorkspaceProvider>
            {children}
            <Toaster richColors position="top-right" />
          </WorkspaceProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
