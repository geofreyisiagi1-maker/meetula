"use client"

import { useEffect, useState } from "react"
import { ArrowUp, ArrowDown, Check, Pencil, Reply, Save, Trash2, X } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Comment, User } from "@/lib/types"
import { CommentForm } from "./comment-form"
import { Textarea } from "@/components/ui/textarea"
import { updateComment, updateReply, voteComment, voteReply } from "@/lib/api"

interface CommentItemProps {
  comment: Comment
  author: User
  isPostAuthor?: boolean
  onReply?: (content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  onDelete?: () => void
  onDeleteReply?: (id: string) => void
  onReplyTo?: (parentId: string, content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  repliesByParent: ReadonlyMap<string, Comment[]>
  canModerateContent?: boolean
  isAcceptedAnswer?: boolean
  canAcceptAnswer?: boolean
  answerActionPending?: boolean
  onAcceptAnswer?: (commentId: string) => void
}

function timeAgo(value: Date) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function CommentItem({ comment, author, isPostAuthor = false, onReply, onDelete, onDeleteReply, onReplyTo, repliesByParent, canModerateContent = false, isAcceptedAnswer = false, canAcceptAnswer = false, answerActionPending = false, onAcceptAnswer }: CommentItemProps) {
  const { user } = useAuth()
  const [votes, setVotes] = useState(comment.upvotes - comment.downvotes)
  const [vote, setVote] = useState<-1 | 0 | 1>((comment.myVote ?? 0) as -1 | 0 | 1)
  const [replying, setReplying] = useState(false)
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState(comment.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const canEdit = user?.id === comment.authorId || canModerateContent
  const canDelete = canEdit
  const replies = repliesByParent.get(comment.id) ?? []

  useEffect(() => {
    setVotes(comment.upvotes - comment.downvotes)
    setVote((comment.myVote ?? 0) as -1 | 0 | 1)
    setContent(comment.content)
  }, [comment.content, comment.downvotes, comment.myVote, comment.upvotes])

  async function saveEdit() {
    setSaving(true)
    setError("")
    try {
      if (comment.parentId) await updateReply(comment.id, content)
      else await updateComment(comment.id, content)
      setEditing(false)
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Could not update this message.")
    } finally {
      setSaving(false)
    }
  }

  const changeVote = async (next: -1 | 1) => {
    const value = vote === next ? 0 : next
    setError("")
    try {
      const result = comment.parentId
        ? await voteReply(comment.id, value)
        : await voteComment(comment.id, value)
      setVotes(result.score)
      setVote(result.my_vote as -1 | 0 | 1)
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : "Could not save your vote.")
    }
  }

  return <div className="min-w-0 rounded-lg py-3">
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"><Avatar className="h-6 w-6 shrink-0"><AvatarImage src={author.avatar} alt="" /><AvatarFallback>{author.displayName.charAt(0)}</AvatarFallback></Avatar><span className="max-w-full break-all text-sm font-medium">{author.username}</span>{isPostAuthor && <Badge variant="outline" className="text-xs">OP</Badge>}{isAcceptedAnswer && <Badge variant="secondary" className="text-xs"><Check className="mr-1 h-3 w-3" />Accepted answer</Badge>}<span className="whitespace-nowrap text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span></div>
    {editing ? <div className="my-2 space-y-2"><Textarea value={content} onChange={(event) => setContent(event.target.value)} rows={4} /><div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => { setContent(comment.content); setEditing(false) }} disabled={saving}><X className="mr-1 h-4 w-4" />Cancel</Button><Button size="sm" onClick={saveEdit} disabled={saving || !content.trim()}><Save className="mr-1 h-4 w-4" />{saving ? "Saving…" : "Save edit"}</Button></div></div> : <p className="my-2 whitespace-pre-wrap text-sm">{content}</p>}
    <div className="flex flex-wrap items-center gap-1"><Button variant="ghost" size="sm" className={cn("h-7 px-2", vote === 1 && "text-primary")} onClick={() => changeVote(1)} aria-label="Upvote"><ArrowUp className="h-4 w-4" /></Button><span className="min-w-6 text-center text-sm">{votes}</span><Button variant="ghost" size="sm" className={cn("h-7 px-2", vote === -1 && "text-accent")} onClick={() => changeVote(-1)} aria-label="Downvote"><ArrowDown className="h-4 w-4" /></Button><Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setReplying((value) => !value)}><Reply className="mr-1 h-4 w-4" />Reply</Button>{canAcceptAnswer && <Button variant={isAcceptedAnswer ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => onAcceptAnswer?.(comment.id)} disabled={answerActionPending} aria-pressed={isAcceptedAnswer}><Check className="mr-1 h-4 w-4" />{isAcceptedAnswer ? "Unmark answer" : "Accept answer"}</Button>}{canEdit && <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setEditing(true)}><Pencil className="mr-1 h-4 w-4" />Edit</Button>}{canDelete && <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={onDelete}><Trash2 className="mr-1 h-4 w-4" />Delete</Button>}</div>
    {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}
    {replying && <div className="ml-3 mt-3 min-w-0 border-l-2 border-border pl-2 sm:ml-6 sm:pl-4"><CommentForm postId={comment.postId} parentId={comment.id} placeholder={`Reply to ${author.username}...`} onCancel={() => setReplying(false)} onSubmit={(content, media) => { onReply?.(content, media); setReplying(false) }} /></div>}
    {replies.length > 0 && <div className="ml-6 mt-2 space-y-2 border-l-2 border-border pl-4">{replies.map((reply) => { const replyAuthor = reply.author; if (!replyAuthor) return null; return <CommentItem key={reply.id} comment={reply} author={replyAuthor} onReply={(content, media) => onReplyTo?.(reply.id, content, media)} onReplyTo={onReplyTo} onDelete={() => onDeleteReply?.(reply.id)} onDeleteReply={onDeleteReply} repliesByParent={repliesByParent} canModerateContent={canModerateContent} /> })}</div>}
  </div>
}
