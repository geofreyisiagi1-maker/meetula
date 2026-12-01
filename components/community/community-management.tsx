"use client"

import { useEffect, useMemo, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Ban, Search, ShieldCheck, UserRoundCog, UserRoundPlus, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Community, User } from "@/lib/types"
import {
  addModerator,
  blockCommunityMember,
  getBlockedCommunityMembers,
  removeModerator,
  unblockCommunityMember,
} from "@/lib/api"

interface CommunityManagementProps {
  community: Community
}

type MemberTab = "members" | "moderators" | "blocked"

export function CommunityManagement({ community }: CommunityManagementProps) {
  const { user: currentUser } = useAuth()
  const currentUserId = String(currentUser?.id)
  const isOwner = currentUserId === community.ownerId
  const canManageMembers = isOwner || (community.adminIds ?? []).includes(currentUserId)
  const [members, setMembers] = useState(community.members ?? [])
  const [moderators, setModerators] = useState(community.moderators ?? [])
  const [blockedMembers, setBlockedMembers] = useState<User[]>([])
  const [isLoadingBlocked, setIsLoadingBlocked] = useState(false)
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<MemberTab>("members")
  const [error, setError] = useState("")
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    setMembers(community.members ?? [])
    setModerators(community.moderators ?? [])
  }, [community.members, community.moderators])

  useEffect(() => {
    if (!canManageMembers) return

    let active = true
    setIsLoadingBlocked(true)
    getBlockedCommunityMembers(community.slug)
      .then((users) => {
        if (active) setBlockedMembers(users)
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load blocked members.")
        }
      })
      .finally(() => {
        if (active) setIsLoadingBlocked(false)
      })

    return () => {
      active = false
    }
  }, [canManageMembers, community.slug])

  const visibleMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return members.filter((user) =>
      user.username.toLowerCase().includes(normalizedQuery) ||
      user.displayName.toLowerCase().includes(normalizedQuery),
    )
  }, [members, query])

  const visibleModerators = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return moderators.filter((user) =>
      user.username.toLowerCase().includes(normalizedQuery) ||
      user.displayName.toLowerCase().includes(normalizedQuery),
    )
  }, [moderators, query])

  const visibleBlockedMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return blockedMembers.filter((user) =>
      user.username.toLowerCase().includes(normalizedQuery) ||
      user.displayName.toLowerCase().includes(normalizedQuery),
    )
  }, [blockedMembers, query])

  if (!canManageMembers) return null

  async function assignModerator(user: User) {
    setSavingId(user.id)
    setError("")
    try {
      const updated = await addModerator(community.slug, user.id)
      setModerators(updated.moderators ?? [])
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not add moderator.")
    } finally {
      setSavingId(null)
    }
  }

  async function unassignModerator(user: User) {
    setSavingId(user.id)
    setError("")
    try {
      await removeModerator(community.slug, user.id)
      setModerators((current) => current.filter((moderator) => moderator.id !== user.id))
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not remove moderator.")
    } finally {
      setSavingId(null)
    }
  }

  async function blockMember(user: User) {
    setSavingId(user.id)
    setError("")
    try {
      await blockCommunityMember(community.slug, user.id)
      setMembers((current) => current.filter((member) => member.id !== user.id))
      setModerators((current) => current.filter((moderator) => moderator.id !== user.id))
      setBlockedMembers((current) =>
        current.some((member) => member.id === user.id) ? current : [...current, user],
      )
    } catch (blockError) {
      setError(blockError instanceof Error ? blockError.message : "Could not block member.")
    } finally {
      setSavingId(null)
    }
  }

  async function unblockMember(user: User) {
    setSavingId(user.id)
    setError("")
    try {
      await unblockCommunityMember(community.slug, user.id)
      setBlockedMembers((current) => current.filter((member) => member.id !== user.id))
    } catch (unblockError) {
      setError(unblockError instanceof Error ? unblockError.message : "Could not unblock member.")
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold">Community members</h2>
            <p className="text-sm text-muted-foreground">
              Manage members and moderators for {community.name}.
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="w-fit">{isOwner ? "Owner controls" : "Admin controls"}</Badge>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      <div className="mt-5 flex gap-2 overflow-x-auto border-b border-border">
        <button
          type="button"
          onClick={() => setTab("members")}
          className={`shrink-0 border-b-2 px-3 pb-2 text-sm font-medium ${tab === "members" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
        >
          All members ({members.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("moderators")}
          className={`shrink-0 border-b-2 px-3 pb-2 text-sm font-medium ${tab === "moderators" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
        >
          Moderators ({moderators.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("blocked")}
          className={`shrink-0 border-b-2 px-3 pb-2 text-sm font-medium ${tab === "blocked" ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
        >
          Blocked ({blockedMembers.length})
        </button>
      </div>

      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={tab === "members" ? "Search community members" : tab === "moderators" ? "Search moderators" : "Search blocked users"}
          aria-label={tab === "members" ? "Search community members" : tab === "moderators" ? "Search moderators" : "Search blocked users"}
          className="pl-9"
        />
      </div>

      {tab === "members" ? (
        <div className="mt-3 divide-y divide-border rounded-xl border border-border/70">
          {visibleMembers.map((user) => {
            const isModerator = moderators.some((moderator) => moderator.id === user.id)
            const isAdmin = (community.adminIds ?? []).includes(user.id)
            const canBlock = user.id !== community.ownerId && (isOwner || !isAdmin)
            return (
              <div key={user.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {user.displayName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.displayName}</p>
                    <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {isModerator ? (
                    <Badge variant="secondary" className="gap-1">
                      <UserRoundCog className="h-3 w-3" />Moderator
                    </Badge>
                  ) : (
                    <Button size="sm" variant="outline" disabled={savingId === user.id} onClick={() => assignModerator(user)}>
                      <UserRoundPlus className="mr-1.5 h-4 w-4" />Moderator
                    </Button>
                  )}
                  {canBlock && (
                    <Button size="sm" variant="destructive" disabled={savingId === user.id} onClick={() => blockMember(user)}>
                      <Ban className="mr-1.5 h-4 w-4" />Block
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
          {visibleMembers.length === 0 && <p className="p-3 text-sm text-muted-foreground">No members found.</p>}
        </div>
      ) : tab === "moderators" ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {visibleModerators.map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-xl border border-border/70 p-3">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary/15 font-semibold text-secondary">
                  {user.displayName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium">{user.displayName}</p>
                  <p className="text-xs text-muted-foreground">@{user.username}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-destructive" disabled={savingId === user.id} onClick={() => unassignModerator(user)}>
                <X className="mr-1 h-4 w-4" />Remove
              </Button>
            </div>
          ))}
          {visibleModerators.length === 0 && (
            <p className="text-sm text-muted-foreground">
              {moderators.length === 0 ? "No moderators assigned yet." : "No moderators found."}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 divide-y divide-border rounded-xl border border-border/70">
          {isLoadingBlocked && <p className="p-3 text-sm text-muted-foreground">Loading blocked users...</p>}
          {visibleBlockedMembers.map((user) => (
            <div key={user.id} className="flex items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.displayName}</p>
                <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
              </div>
              <Button size="sm" variant="outline" disabled={savingId === user.id} onClick={() => unblockMember(user)}>
                Unblock
              </Button>
            </div>
          ))}
          {!isLoadingBlocked && visibleBlockedMembers.length === 0 && (
            <p className="p-3 text-sm text-muted-foreground">No blocked users.</p>
          )}
        </div>
      )}
    </section>
  )
}
