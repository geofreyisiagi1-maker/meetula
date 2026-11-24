"use client"

import { useEffect, useState } from "react"
import { Check, Lock, X } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Community } from "@/lib/types"
import { decideJoinRequest, getJoinRequests } from "@/lib/api"

type JoinRequest = { id: string | number; user_id: string | number; username: string }

export function CommunityJoinAccess({ community }: { community: Community }) {
  const { user } = useAuth()
  const requiresApproval = community.joinPolicy === "approval" || community.visibility === "private"
  const canReview = Boolean(
    user && (
      String(user.id) === community.ownerId
      || community.moderatorIds?.includes(String(user.id))
    ),
  )
  const [pending, setPending] = useState<JoinRequest[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (!canReview || !requiresApproval) return
    let active = true
    getJoinRequests(community.slug)
      .then((requests) => { if (active) setPending(requests) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load join requests.") })
    return () => { active = false }
  }, [canReview, community.slug, requiresApproval])

  if (!requiresApproval || !canReview) return null

  async function decide(userId: string | number, decision: "approve" | "reject") {
    setError("")
    try {
      await decideJoinRequest(community.slug, String(userId), decision)
      setPending((items) => items.filter((item) => item.user_id !== userId))
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Could not update the join request.")
    }
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Lock className="h-5 w-5" /></div><div><h2 className="font-semibold">Membership requests</h2><p className="text-sm text-muted-foreground">Approve or decline requests to join {community.name}.</p></div></div>
        <Badge variant="secondary">{pending.length} pending</Badge>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      <div className="mt-4 space-y-2">
        {pending.map((request) => <div key={request.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3"><div><p className="text-sm font-medium">@{request.username}</p></div><div className="flex gap-2"><Button size="sm" onClick={() => decide(request.user_id, "approve")}><Check className="mr-1 h-4 w-4" />Accept</Button><Button size="sm" variant="outline" onClick={() => decide(request.user_id, "reject")}><X className="mr-1 h-4 w-4" />Decline</Button></div></div>)}
        {pending.length === 0 && !error && <p className="text-sm text-muted-foreground">No pending join requests.</p>}
      </div>
    </section>
  )
}
