"use client"

import { useMemo, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { CommentItem } from "./comment-item"
import { CommentForm } from "./comment-form"
import { Button } from "@/components/ui/button"
import { Check, MessageSquare } from "lucide-react"
import type { Comment } from "@/lib/types"
import { createComment, createReply, deleteComment, deleteReply, setAcceptedAnswer } from "@/lib/api"

interface CommentListProps {
  comments: Comment[]
  postId: string
  postSlug: string
  postAuthorId: string
  communitySlug: string
  communityOwnerId?: string
  communityModeratorIds?: string[]
  isQuestion?: boolean
}

export function CommentList({ comments, postId, postSlug, postAuthorId, communitySlug, communityOwnerId, communityModeratorIds = [], isQuestion = false }: CommentListProps) {
  const { user } = useAuth()
  const canAcceptAnswer = isQuestion && String(user?.id) === postAuthorId
  const canModerateContent = Boolean(
    user && (String(user?.id) === communityOwnerId || communityModeratorIds.includes(String(user.id))),
  )
  const [sortBy, setSortBy] = useState<"best" | "new" | "old">("best")
  const [localComments, setLocalComments] = useState(comments)
  const [error, setError] = useState("")
  const [acceptedAnswerId, setAcceptedAnswerId] = useState(
    comments.find((comment) => comment.isAcceptedAnswer)?.id,
  )
  const [savingAnswer, setSavingAnswer] = useState(false)
  const repliesByParent = useMemo(() => {
    const grouped = new Map<string, Comment[]>()
    for (const comment of localComments) {
      if (!comment.parentId) continue
      const replies = grouped.get(comment.parentId) ?? []
      replies.push(comment)
      grouped.set(comment.parentId, replies)
    }
    return grouped
  }, [localComments])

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
      const visited = new Set<string>()
      while (root.parentId) {
        if (visited.has(root.id)) throw new Error("Could not determine the reply thread. Please reload the page.")
        visited.add(root.id)
        const ancestor = localComments.find((comment) => comment.id === root.parentId)
        if (!ancestor) throw new Error("Could not determine the reply thread. Please reload the page.")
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

  async function toggleAcceptedAnswer(commentId: string) {
    const nextAcceptedAnswerId = acceptedAnswerId === commentId ? undefined : commentId
    setError("")
    setSavingAnswer(true)
    try {
      await setAcceptedAnswer(postSlug, nextAcceptedAnswerId)
      setAcceptedAnswerId(nextAcceptedAnswerId)
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : "Could not update the accepted answer.")
    } finally {
      setSavingAnswer(false)
    }
  }

  const sortedComments = [...localComments].filter((comment) => !comment.parentId).sort((a, b) => {
    if (sortBy === "new") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    if (sortBy === "old") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
  })

  return <div className="min-w-0 space-y-4" id="comments">
    <CommentForm postId={postId} onSubmit={(content, media) => addComment(content, undefined, media)} />
    {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-4"><div className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-muted-foreground" /><span className="font-medium">{localComments.filter((comment) => !comment.parentId).length} Comments</span></div><div className="flex gap-1"><Button variant={sortBy === "best" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("best")}>Best</Button><Button variant={sortBy === "new" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("new")}>New</Button><Button variant={sortBy === "old" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("old")}>Old</Button></div></div>
    <div className="space-y-2">{sortedComments.map((comment) => {
      const author = comment.author
      if (!author) return null
      return <CommentItem key={comment.id} comment={comment} author={author} isPostAuthor={comment.authorId === postAuthorId} canModerateContent={canModerateContent} isAcceptedAnswer={acceptedAnswerId === comment.id} canAcceptAnswer={canAcceptAnswer} answerActionPending={savingAnswer} onAcceptAnswer={toggleAcceptedAnswer} onReply={(content, media) => addComment(content, comment.id, media)} onDelete={() => removeComment(comment.id)} onDeleteReply={removeComment} onReplyTo={(parentId, content, media) => addComment(content, parentId, media)} repliesByParent={repliesByParent} />
    })}</div>
    {!sortedComments.length && <div className="py-8 text-center text-muted-foreground"><MessageSquare className="mx-auto mb-2 h-8 w-8 opacity-50" /><p>No comments yet. Start the conversation!</p></div>}
  </div>
}
