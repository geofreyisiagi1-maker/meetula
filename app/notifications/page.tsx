"use client"

import Link from "next/link"
import { Bell, MessageCircle, ThumbsUp, UserPlus, Check, ArrowLeft } from "lucide-react"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const notifications = [
  { id: "1", type: "reply", title: "Amina replied to your post", detail: "How do people find reliable local services?", time: "12 min ago", unread: true, avatar: "AM", href: "/post/1" },
  { id: "2", type: "upvote", title: "Your post received an upvote", detail: "Weekend markets worth visiting", time: "1 hour ago", unread: true, avatar: "KO", href: "/post/2" },
  { id: "3", type: "follow", title: "Samuel joined a community you manage", detail: "Nairobi Creatives", time: "3 hours ago", unread: false, avatar: "SK", href: "/c/nairobi-creatives" },
  { id: "4", type: "mention", title: "You were mentioned in a conversation", detail: "African founders and builders", time: "Yesterday", unread: false, avatar: "JT", href: "/post/3" },
]

function NotificationIcon({ type }: { type: string }) {
  if (type === "reply" || type === "mention") return <MessageCircle className="h-4 w-4" />
  if (type === "upvote") return <ThumbsUp className="h-4 w-4" />
  return <UserPlus className="h-4 w-4" />
}

export default function NotificationsPage() {
  return <div className="min-h-screen bg-background pb-16 lg:pb-0"><Header /><main className="mx-auto max-w-3xl px-4 py-8"><Button variant="ghost" size="sm" asChild className="mb-5 -ml-2 gap-1"><Link href="/"><ArrowLeft className="h-4 w-4" />Back</Link></Button><div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Your activity</p><h1 className="mt-1 text-2xl font-bold tracking-tight">Notifications</h1></div><Button variant="outline" size="sm"><Check className="mr-2 h-4 w-4" />Mark all read</Button></div><div className="overflow-hidden rounded-xl border border-border bg-card">{notifications.map((notification) => <Link key={notification.id} href={notification.href} className={`flex items-start gap-4 border-b border-border p-4 transition-colors last:border-b-0 hover:bg-muted/50 ${notification.unread ? "bg-muted/30" : ""}`}><div className="relative shrink-0"><Avatar className="h-10 w-10"><AvatarImage src="" alt="" /><AvatarFallback>{notification.avatar}</AvatarFallback></Avatar><span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground"><NotificationIcon type={notification.type} /></span></div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium">{notification.title}</p>{notification.unread && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}</div><p className="mt-1 truncate text-sm text-muted-foreground">{notification.detail}</p><p className="mt-2 text-xs text-muted-foreground">{notification.time}</p></div></Link>)}</div></main><MobileNav /></div>
}
