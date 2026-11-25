"use client"

import { useMemo, useState } from "react"
import { MessageSquare } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { CommentItem } from "./comment-item"
import { CommentForm } from "./comment-form"
import { cn } from "@/lib/utils"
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

type SortBy = "best" | "new" | "old"

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "best", label: "Best" },
  { value: "new", label: "Newest" },
  { value: "old", label: "Oldest" },
]

export function CommentList({
  comments,
  postId,
  postSlug,
  postAuthorId,
  communitySlug,
  communityOwnerId,
  communityModeratorIds = [],
  isQuestion = false,
}: CommentListProps) {
  const { user } = useAuth()
  const canAcceptAnswer = isQuestion && String(user?.id) === postAuthorId
  const canModerateContent = Boolean(
    user && (String(user.id) === communityOwnerId || communityModeratorIds.includes(String(user.id))),
  )
  const [sortBy, setSortBy] = useState<SortBy>("best")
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

  const sortedComments = useMemo(() => {
    return localComments
      .filter((comment) => !comment.parentId)
      .sort((a, b) => {
        if (sortBy === "new") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        if (sortBy === "old") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        return b.upvotes - b.downvotes - (a.upvotes - a.downvotes)
      })
  }, [localComments, sortBy])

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

  return (
    <div className="min-w-0 space-y-5" id="comments">
      <CommentForm
        postId={postId}
        placeholder={isQuestion ? "Write an answer…" : "Add to the discussion…"}
        onSubmit={(content, media) => addComment(content, undefined, media)}
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {sortedComments.length > 0 && (
        <div className="flex min-w-0 items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">Sort by</span>
          <div role="group" aria-label="Sort comments" className="inline-flex rounded-full bg-muted p-0.5">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSortBy(option.value)}
                aria-pressed={sortBy === option.value}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  sortBy === option.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="divide-y divide-border">
        {sortedComments.map((comment) => {
          const author = comment.author
          if (!author) return null
          return (
            <CommentItem
              key={comment.id}
              comment={comment}
              author={author}
              isPostAuthor={comment.authorId === postAuthorId}
              postAuthorId={postAuthorId}
              canModerateContent={canModerateContent}
              isAcceptedAnswer={acceptedAnswerId === comment.id}
              canAcceptAnswer={canAcceptAnswer}
              answerActionPending={savingAnswer}
              onAcceptAnswer={toggleAcceptedAnswer}
              onReply={(content, media) => addComment(content, comment.id, media)}
              onDelete={() => removeComment(comment.id)}
              onDeleteReply={removeComment}
              onReplyTo={(parentId, content, media) => addComment(content, parentId, media)}
              repliesByParent={repliesByParent}
            />
          )
        })}
      </div>

      {!sortedComments.length && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
          <MessageSquare className="h-7 w-7 text-muted-foreground/60" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            {isQuestion ? "No answers yet" : "No comments yet"}
          </p>
          <p className="text-sm text-muted-foreground">
            {isQuestion ? "Be the first to answer this question." : "Be the first to share your thoughts."}
          </p>
        </div>
      )}
    </div>
  )
}