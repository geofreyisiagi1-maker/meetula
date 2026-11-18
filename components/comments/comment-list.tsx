"use client"

import { useState } from "react"
import { CommentItem } from "./comment-item"
import { CommentForm } from "./comment-form"
import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"
import type { Comment } from "@/lib/types"
import { users } from "@/lib/mock-data"

interface CommentListProps { comments: Comment[]; postId: string; postAuthorId: string; isQuestion?: boolean }

export function CommentList({ comments, postId, postAuthorId, isQuestion = false }: CommentListProps) {
  const [sortBy, setSortBy] = useState<"best" | "new" | "old">("best")
  const [localComments, setLocalComments] = useState(comments)
  const [answeredId, setAnsweredId] = useState<string | null>(comments.find((comment) => comment.isAcceptedAnswer)?.id ?? null)

  const addComment = (content: string, parentId?: string, media?: { imageUrl?: string; linkUrl?: string }) => {
    const comment: Comment = { id: `comment-${Date.now()}`, content: media?.linkUrl ? `${content}\n${media.linkUrl}` : content, authorId: users[0].id, postId, parentId, upvotes: 1, downvotes: 0, createdAt: new Date() }
    setLocalComments((current) => [comment, ...current])
  }
  const deleteComment = (commentId: string) => setLocalComments((current) => current.filter((comment) => comment.id !== commentId && comment.parentId !== commentId))
  const acceptAnswer = (commentId: string) => { if (!isQuestion) return; setAnsweredId(commentId); setLocalComments((current) => current.map((comment) => ({ ...comment, isAcceptedAnswer: comment.id === commentId }))) }

  const sortedComments = [...localComments].filter((comment) => !comment.parentId).sort((a, b) => {
    if (sortBy === "new") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    if (sortBy === "old") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    if (isQuestion && a.isAcceptedAnswer !== b.isAcceptedAnswer) return a.isAcceptedAnswer ? -1 : 1
    return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
  })

  return <div className="min-w-0 space-y-4" id="comments">
    <CommentForm postId={postId} onSubmit={(content, media) => addComment(content, undefined, media)} />
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border pt-4"><div className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-muted-foreground" /><span className="font-medium">{localComments.length} Comments</span></div><div className="flex gap-1"><Button variant={sortBy === "best" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("best")}>Best</Button><Button variant={sortBy === "new" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("new")}>New</Button><Button variant={sortBy === "old" ? "secondary" : "ghost"} size="sm" onClick={() => setSortBy("old")}>Old</Button></div></div>
    <div className="space-y-2">{sortedComments.map((comment) => { const author = users.find((user) => user.id === comment.authorId); if (!author) return null; return <CommentItem key={comment.id} comment={{ ...comment, isAcceptedAnswer: answeredId === comment.id }} author={author} isPostAuthor={author.id === postAuthorId} isQuestion={isQuestion} onReply={(content, media) => addComment(content, comment.id, media)} onAccept={() => acceptAnswer(comment.id)} onDelete={() => deleteComment(comment.id)} onDeleteReply={deleteComment} onReplyTo={(parentId, content, media) => addComment(content, parentId, media)} replies={localComments.filter((reply) => reply.parentId === comment.id)} /> })}</div>
    {!sortedComments.length && <div className="py-8 text-center text-muted-foreground"><MessageSquare className="mx-auto mb-2 h-8 w-8 opacity-50" /><p>No comments yet. Start the conversation!</p></div>}
  </div>
}
