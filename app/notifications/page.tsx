"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { Bell, MessageCircle, ThumbsUp, UserPlus, Check, ArrowLeft } from "lucide-react"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/api"
import type { Notification } from "@/lib/types"

function NotificationIcon({ type }: { type: string }) {
  if (type.endsWith("_comment") || type.endsWith("_reply")) return <MessageCircle className="h-4 w-4" />
  if (type.endsWith("_vote")) return <ThumbsUp className="h-4 w-4" />
  if (type.startsWith("community_") || type === "join_request_decision") return <UserPlus className="h-4 w-4" />
  return <Bell className="h-4 w-4" />
}

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getNotifications()
      .then((data) => {
        if (active) setNotifications(data)
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load notifications.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const unreadCount = notifications.filter((notification) => !notification.isRead).length

  async function handleMarkAllRead() {
    setBusy(true)
    setError("")
    try {
      await markAllNotificationsRead()
      setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })))
      window.dispatchEvent(new Event("notifications:updated"))
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Could not mark notifications as read.")
    } finally {
      setBusy(false)
    }
  }

  async function handleNotificationClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    notification: Notification,
  ) {
    if (notification.isRead || !notification.targetUrl) return

    event.preventDefault()
    setError("")
    try {
      await markNotificationRead(notification.id)
      setNotifications((current) => current.map((item) =>
        item.id === notification.id ? { ...item, isRead: true } : item,
      ))
      window.dispatchEvent(new Event("notifications:updated"))
      router.push(notification.targetUrl)
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Could not mark notification as read.")
    }
  }

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Button variant="ghost" size="sm" asChild className="mb-5 -ml-2 gap-1">
          <Link href="/"><ArrowLeft className="h-4 w-4" />Back</Link>
        </Button>
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Your activity</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Notifications</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={busy || unreadCount === 0 || loading}
            onClick={handleMarkAllRead}
          >
            <Check className="mr-2 h-4 w-4" />Mark all read
          </Button>
        </div>

        {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {loading ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">You’re all caught up. No notifications yet.</p>
          ) : notifications.map((notification) => {
            const actorName = notification.actor?.displayName ?? "Meetula"
            const initials = actorName.slice(0, 2).toUpperCase()
            const className = `flex items-start gap-4 border-b border-border p-4 transition-colors last:border-b-0 hover:bg-muted/50 ${notification.isRead ? "" : "bg-muted/30"}`
            const content = (
              <>
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={notification.actor?.avatar ?? ""} alt={actorName} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground">
                    <NotificationIcon type={notification.type} />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{notification.message}</p>
                    {!notification.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                  </p>
                </div>
              </>
            )

            return notification.targetUrl ? (
              <Link
                key={notification.id}
                href={notification.targetUrl}
                onClick={(event) => void handleNotificationClick(event, notification)}
                className={className}
              >
                {content}
              </Link>
            ) : (
              <div key={notification.id} className={className}>
                {content}
              </div>
            )
          })}
        </div>
      </main>
      <MobileNav />
    </div>
  )
}
