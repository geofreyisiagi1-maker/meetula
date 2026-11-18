"use client"

import { useState } from "react"
import { Check, Lock, UserPlus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Community } from "@/lib/types"
import { users } from "@/lib/mock-data"

export function CommunityJoinAccess({ community }: { community: Community }) {
  const currentUserId = "1"
  const canReview = community.ownerId === currentUserId || community.id === "1" || community.adminIds?.includes(currentUserId) || community.moderatorIds?.includes(currentUserId)
  const [requested, setRequested] = useState(community.pendingMemberIds?.includes(currentUserId) ?? false)
  const [pending, setPending] = useState(community.pendingMemberIds ?? ["3"])
  const [members, setMembers] = useState(community.memberCount)

  if (community.visibility !== "private") return null

  const approve = (id: string) => {
    setPending((items) => items.filter((item) => item !== id))
    setMembers((count) => count + 1)
  }
  const decline = (id: string) => setPending((items) => items.filter((item) => item !== id))

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Lock className="h-5 w-5" /></div><div><h2 className="font-semibold">Private community</h2><p className="text-sm text-muted-foreground">People need approval before they can join this community.</p></div></div>
        <Badge variant="secondary">{members} members</Badge>
      </div>
      {!canReview && <Button className="mt-4" variant={requested ? "secondary" : "default"} onClick={() => setRequested(true)} disabled={requested}><UserPlus className="mr-2 h-4 w-4" />{requested ? "Join request pending" : "Request to join"}</Button>}
      {canReview && <div className="mt-5"><h3 className="text-sm font-semibold">Pending requests ({pending.length})</h3><div className="mt-3 space-y-2">{pending.map((id) => { const user = users.find((item) => item.id === id); if (!user) return null; return <div key={id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3"><div><p className="text-sm font-medium">{user.displayName}</p><p className="text-xs text-muted-foreground">@{user.username} wants to join</p></div><div className="flex gap-2"><Button size="sm" onClick={() => approve(id)}><Check className="mr-1 h-4 w-4" />Accept</Button><Button size="sm" variant="outline" onClick={() => decline(id)}><X className="mr-1 h-4 w-4" />Decline</Button></div></div>})}{pending.length === 0 && <p className="text-sm text-muted-foreground">No pending join requests.</p>}</div></div>}
    </section>
  )
}
