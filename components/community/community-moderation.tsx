"use client"

import { useMemo, useState } from "react"
import { Ban, ClipboardList, MessageSquare, ShieldAlert, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Community } from "@/lib/types"
import { comments, posts, users } from "@/lib/mock-data"

export function CommunityModeration({ community }: { community: Community }) {
  const currentUserId = "1"
  const canModerate = community.ownerId === currentUserId || community.id === "1" || community.adminIds?.includes(currentUserId) || community.moderatorIds?.includes(currentUserId)
  const [removedPosts, setRemovedPosts] = useState<string[]>([])
  const [removedComments, setRemovedComments] = useState<string[]>([])
  const [blockedUsers, setBlockedUsers] = useState<string[]>([])

  const communityPosts = useMemo(() => posts.filter((post) => post.communityId === community.id && !removedPosts.includes(post.id)), [community.id, removedPosts])
  const communityComments = useMemo(() => comments.filter((comment) => communityPosts.some((post) => post.id === comment.postId) && !removedComments.includes(comment.id)), [communityPosts, removedComments])
  if (!canModerate) return null

  return <section className="rounded-lg border border-border bg-card p-4">
    <div className="flex items-start gap-3"><div className="rounded-lg bg-accent/10 p-2 text-accent"><ShieldAlert className="h-5 w-5" /></div><div><h2 className="font-semibold">Moderation center</h2><p className="text-sm text-muted-foreground">Review activity and manage {community.name}.</p></div></div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-md bg-muted/50 p-3"><ClipboardList className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-bold">{communityPosts.length}</p><p className="text-xs text-muted-foreground">Visible posts</p></div><div className="rounded-md bg-muted/50 p-3"><MessageSquare className="mb-2 h-4 w-4 text-secondary" /><p className="text-2xl font-bold">{communityComments.length}</p><p className="text-xs text-muted-foreground">Visible comments</p></div><div className="rounded-md bg-muted/50 p-3"><Ban className="mb-2 h-4 w-4 text-accent" /><p className="text-2xl font-bold">{blockedUsers.length}</p><p className="text-xs text-muted-foreground">Blocked users</p></div></div>
    <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">Recent activity</h3>{communityPosts.slice(0, 5).map((post) => { const author = users.find((user) => user.id === post.authorId); return <div key={post.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{post.title}</p><p className="text-xs text-muted-foreground">by {author?.username ?? "member"}</p></div><div className="flex shrink-0 gap-1"><Button size="sm" variant="ghost" className="text-destructive" onClick={() => setRemovedPosts((current) => [...current, post.id])} aria-label={`Delete ${post.title}`}><Trash2 className="h-4 w-4" /></Button>{author && <Button size="sm" variant="ghost" className="text-accent" onClick={() => setBlockedUsers((current) => Array.from(new Set([...current, author.id])))} aria-label={`Block ${author.username}`}><Ban className="h-4 w-4" /></Button>}</div></div>})}</div>
    <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">Comments</h3>{communityComments.slice(0, 5).map((comment) => <div key={comment.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3"><p className="line-clamp-2 text-sm">{comment.content}</p><Button size="sm" variant="ghost" className="shrink-0 text-destructive" onClick={() => setRemovedComments((current) => [...current, comment.id])} aria-label="Delete comment"><Trash2 className="h-4 w-4" /></Button></div>)}</div>
    {blockedUsers.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{blockedUsers.map((id) => <Badge key={id} variant="destructive">Blocked: {users.find((user) => user.id === id)?.username}</Badge>)}</div>}
  </section>
}
