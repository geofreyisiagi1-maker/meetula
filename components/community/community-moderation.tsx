"use client"

import { useEffect, useMemo, useState } from "react"
import { ClipboardList, MessageSquare, ShieldAlert, Trash2 } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import type { Comment, Community, Post } from "@/lib/types"
import { deleteComment, deletePost, getCommunityPosts, getPostComments } from "@/lib/api"

export function CommunityModeration({ community }: { community: Community }) {
  const { user } = useAuth()
  const canModerate = Boolean(
    user && (
      String(user.id) === community.ownerId
      || community.moderatorIds?.includes(String(user.id))
    ),
  )
  const [communityPosts, setCommunityPosts] = useState<Post[]>([])
  const [communityComments, setCommunityComments] = useState<Comment[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (!canModerate) return
    let active = true
    getCommunityPosts(community.id)
      .then(async (posts) => {
        const allComments = await Promise.all(posts.map((post) => getPostComments(post.id)))
        if (active) {
          setCommunityPosts(posts)
          setCommunityComments(allComments.flat())
        }
      })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load moderation activity.") })
    return () => { active = false }
  }, [canModerate, community.id])

  const visibleComments = useMemo(() => communityComments.filter((comment) => !comment.parentId), [communityComments])
  if (!canModerate) return null

  async function removePost(post: Post) {
    setError("")
    try {
      await deletePost(post.slug ?? post.id)
      setCommunityPosts((items) => items.filter((item) => item.id !== post.id))
      setCommunityComments((items) => items.filter((item) => item.postId !== post.id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not remove post.")
    }
  }

  async function removeComment(comment: Comment) {
    setError("")
    try {
      if (comment.parentId) throw new Error("Removing replies from this moderation screen is not supported.")
      await deleteComment(comment.id)
      setCommunityComments((items) => items.filter((item) => item.id !== comment.id && item.parentId !== comment.id))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not remove comment.")
    }
  }

  return <section className="rounded-lg border border-border bg-card p-4">
    <div className="flex items-start gap-3"><div className="rounded-lg bg-accent/10 p-2 text-accent"><ShieldAlert className="h-5 w-5" /></div><div><h2 className="font-semibold">Moderation center</h2><p className="text-sm text-muted-foreground">Review activity and manage {community.name}.</p></div></div>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-md bg-muted/50 p-3"><ClipboardList className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-bold">{communityPosts.length}</p><p className="text-xs text-muted-foreground">Posts</p></div><div className="rounded-md bg-muted/50 p-3"><MessageSquare className="mb-2 h-4 w-4 text-secondary" /><p className="text-2xl font-bold">{visibleComments.length}</p><p className="text-xs text-muted-foreground">Comments</p></div></div>
    <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">Recent posts</h3>{communityPosts.slice(0, 10).map((post) => <div key={post.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{post.title}</p><p className="text-xs text-muted-foreground">by {post.author?.username ?? "member"}</p></div><Button size="sm" variant="ghost" className="text-destructive" onClick={() => removePost(post)} aria-label={`Delete ${post.title}`}><Trash2 className="h-4 w-4" /></Button></div>)}</div>
    <div className="mt-5 space-y-3"><h3 className="text-sm font-semibold">Comments</h3>{visibleComments.slice(0, 10).map((comment) => <div key={comment.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3"><p className="line-clamp-2 break-words whitespace-pre-wrap text-sm">{comment.content}</p><Button size="sm" variant="ghost" className="shrink-0 text-destructive" onClick={() => removeComment(comment)} aria-label="Delete comment"><Trash2 className="h-4 w-4" /></Button></div>)}</div>
    <p className="mt-4 text-xs text-muted-foreground">Member blocking is not supported by the backend.</p>
  </section>
}
