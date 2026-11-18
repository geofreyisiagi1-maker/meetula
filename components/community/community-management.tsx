"use client"

import { useMemo, useState } from "react"
import { Ban, Check, Search, Shield, ShieldCheck, UserRoundCog, UserRoundPlus, X } from "lucide-react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Community } from "@/lib/types"
import { users } from "@/lib/mock-data"

interface CommunityManagementProps { community: Community }
type ConfirmAction = { title: string; description: string; confirmLabel: string; tone?: "danger" | "default"; onConfirm: () => void }

export function CommunityManagement({ community }: CommunityManagementProps) {
  const currentUserId = "1"
  const isOwner = community.ownerId === currentUserId || community.id === "1"
  const [adminIds, setAdminIds] = useState(community.adminIds ?? ["1"])
  const [moderatorIds, setModeratorIds] = useState(community.moderatorIds ?? ["2"])
  const [blockedIds, setBlockedIds] = useState<string[]>([])
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<"members" | "moderators">("members")
  const [pending, setPending] = useState<ConfirmAction | null>(null)

  const members = useMemo(() => users.filter((user) => user.username.toLowerCase().includes(query.toLowerCase()) || user.displayName.toLowerCase().includes(query.toLowerCase())), [query])
  const moderators = users.filter((user) => moderatorIds.includes(user.id))
  const admins = users.filter((user) => adminIds.includes(user.id))

  if (!isOwner) return null

  function addModerator(id: string) {
    setModeratorIds((current) => Array.from(new Set([...current, id])))
  }

  function requestRemoveModerator(id: string) {
    const user = users.find((item) => item.id === id)
    if (!user) return
    setPending({ title: `Remove ${user.displayName} as moderator?`, description: `${user.displayName} will no longer be able to moderate posts, comments, or members in ${community.name}.`, confirmLabel: "Remove moderator", tone: "danger", onConfirm: () => setModeratorIds((current) => current.filter((item) => item !== id)) })
  }

  function requestBlock(id: string) {
    const user = users.find((item) => item.id === id)
    if (!user) return
    const isBlocked = blockedIds.includes(id)
    setPending({ title: isBlocked ? `Unblock ${user.displayName}?` : `Block ${user.displayName}?`, description: isBlocked ? `${user.displayName} will be able to participate in ${community.name} again.` : `${user.displayName} will be unable to post, comment, or participate in ${community.name}.`, confirmLabel: isBlocked ? "Unblock member" : "Block member", tone: isBlocked ? "default" : "danger", onConfirm: () => setBlockedIds((current) => isBlocked ? current.filter((item) => item !== id) : [...current, id]) })
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-primary/10 p-2.5 text-primary"><ShieldCheck className="h-5 w-5" /></div><div><h2 className="font-semibold">Community members</h2><p className="text-sm text-muted-foreground">Manage members, moderators, and access for {community.name}.</p></div></div>
        <Badge variant="secondary" className="w-fit">Admin controls</Badge>
      </div>

      <div className="mt-5 flex gap-2 border-b border-border">
        <button type="button" onClick={() => setTab("members")} className={`border-b-2 px-3 pb-2 text-sm font-medium ${tab === "members" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>All members ({users.length})</button>
        <button type="button" onClick={() => setTab("moderators")} className={`border-b-2 px-3 pb-2 text-sm font-medium ${tab === "moderators" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>Moderators ({moderators.length})</button>
      </div>

      {tab === "members" ? <>
        <div className="relative mt-4"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search community members" className="pl-9" /></div>
        <div className="mt-3 divide-y divide-border rounded-xl border border-border/70">
          {members.map((user) => { const isModerator = moderatorIds.includes(user.id); const isAdmin = adminIds.includes(user.id); const isBlocked = blockedIds.includes(user.id); return <div key={user.id} className="flex items-center justify-between gap-3 p-3"><div className="flex min-w-0 items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{user.displayName.charAt(0)}</div><div className="min-w-0"><p className="truncate text-sm font-medium">{user.displayName}</p><p className="truncate text-xs text-muted-foreground">@{user.username}</p></div></div><div className="flex shrink-0 items-center gap-2">{isAdmin && <Badge variant="outline" className="hidden gap-1 sm:flex"><Shield className="h-3 w-3" />Admin</Badge>}{isModerator && <Badge variant="secondary" className="hidden gap-1 sm:flex"><UserRoundCog className="h-3 w-3" />Moderator</Badge>}{isBlocked && <Badge variant="destructive" className="hidden sm:flex">Blocked</Badge>}{!isModerator && !isAdmin && !isBlocked && <Button size="sm" variant="outline" onClick={() => addModerator(user.id)}><UserRoundPlus className="mr-1.5 h-4 w-4" />Moderator</Button>}{user.id !== currentUserId && <Button size="sm" variant={isBlocked ? "outline" : "ghost"} className={isBlocked ? "text-secondary" : "text-destructive"} onClick={() => requestBlock(user.id)}>{isBlocked ? <><Check className="mr-1.5 h-4 w-4" />Unblock</> : <><Ban className="mr-1.5 h-4 w-4" />Block</>}</Button>}</div></div> })}
        </div>
      </> : <div className="mt-4 grid gap-3 sm:grid-cols-2">{moderators.map((user) => <div key={user.id} className="flex items-center justify-between rounded-xl border border-border/70 p-3"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 font-semibold text-secondary">{user.displayName.charAt(0)}</div><div><p className="text-sm font-medium">{user.displayName}</p><p className="text-xs text-muted-foreground">@{user.username}</p></div></div><Button variant="ghost" size="sm" className="text-destructive" onClick={() => requestRemoveModerator(user.id)}><X className="mr-1 h-4 w-4" />Remove</Button></div>)}{moderators.length === 0 && <p className="text-sm text-muted-foreground">No moderators assigned yet.</p>}</div>}

      {pending && <AlertDialog open onOpenChange={(open) => !open && setPending(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{pending.title}</AlertDialogTitle><AlertDialogDescription>{pending.description} This action requires confirmation.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel onClick={() => setPending(null)}>Cancel</AlertDialogCancel><AlertDialogAction className={pending.tone === "danger" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""} onClick={() => { pending.onConfirm(); setPending(null) }}>{pending.confirmLabel}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>}
    </section>
  )
}
