"use client"

import { useState } from "react"
import { CommentItem } from "./comment-item"
import { CommentForm } from "./comment-form"
import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"
import type { Comment } from "@/lib/types"
import { createComment, createReply, deleteComment, deleteReply } from "@/lib/api"

interface CommentListProps { comments: Comment[]; postId: string; postAuthorId: string; communitySlug: string; isQuestion?: boolean }

export function CommentList({ comments, postId, postAuthorId, communitySlug, isQuestion = false }: CommentListProps) {
  const [sortBy, setSortBy] = useState<"best" | "new" | "old">("best")
  const [localComments, setLocalComments] = useState(comments)
  const [error, setError] = useState("")

  async function addComment(content: string, parentId?: string, media?: { linkUrl?: string }) {
    const body = media?.linkUrl ? `${content}\n${media.linkUrl}` : content
    setError("")
    try {
      if (!parentId) {
        const comment = await createComment(postId, body, communitySlug)
        setLocalComments((current) => [...current, comment])
        return
      }

      const parent = localComments.find((comment) => comment.id === parentId)
      if (!parent) throw new Error("Could not find the comment you are replying to.")
      let root = parent
      while (root.parentId) {
        const ancestor = localComments.find((comment) => comment.id === root.parentId)
        if (!ancestor) break
        root = ancestor
      }
      const reply = await createReply(root.id, body, communitySlug, parent.parentId ? parent.id : undefined)
      setLocalComments((current) => [...current, reply])
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not save your comment.")
    }
  }

  async function removeComment(commentId: string) {
    const comment = localComments.find((item) => item.id === commentId)
    if (!comment) return
    setError("")
    try {
      if (comment.parentId) await deleteReply(commentId)
      else await deleteComment(commentId)
      setLocalComments((current) => current.filter((item) => item.id !== commentId && item.parentId !== commentId))
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this comment.")
    }
  }

  const sortedComments = [...localComments].filter((comment) => !comment.parentId).sort((a, b) => {
    if (sortBy === "new") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    if (sortBy === "old") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
  })

  return <div className="min-w-0 space-y-4" id="comments">
    <CommentForm postId={postId} onSubmit={(content, media) => addComment(content, undefined, media)} />
    {isQuestion && <p className="text-xs text-muted-foreground">Answer acceptance is not supported by the current backend.</p>}
    {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-4"><div className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-muted-foreground" /><span className="font-medium">{localComments.filter((comment) => !comment.parentId).length} Comments</span></div><div className="flex gap-1"><Button variant={sortBy === "best" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("best")}>Best</Button><Button variant={sortBy === "new" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("new")}>New</Button><Button variant={sortBy === "old" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("old")}>Old</Button></div></div>
    <div className="space-y-2">{sortedComments.map((comment) => {
      const author = comment.author
      if (!author) return null
      return <CommentItem key={comment.id} comment={comment} author={author} isPostAuthor={comment.authorId === postAuthorId} onReply={(content, media) => addComment(content, comment.id, media)} onDelete={() => removeComment(comment.id)} onDeleteReply={removeComment} onReplyTo={(parentId, content, media) => addComment(content, parentId, media)} replies={localComments.filter((reply) => reply.parentId === comment.id)} />
    })}</div>
    {!sortedComments.length && <div className="py-8 text-center text-muted-foreground"><MessageSquare className="mx-auto mb-2 h-8 w-8 opacity-50" /><p>No comments yet. Start the conversation!</p></div>}
  </div>
}
