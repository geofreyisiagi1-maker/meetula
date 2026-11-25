"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUp, ArrowDown, Check, MoreHorizontal, Pencil, Reply, Save, Trash2, X } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { Comment, User } from "@/lib/types"
import { CommentForm } from "./comment-form"
import { updateComment, updateReply, voteComment, voteReply } from "@/lib/api"

interface CommentItemProps {
  comment: Comment
  author: User
  isPostAuthor?: boolean
  postAuthorId?: string
  depth?: number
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

// Replies stop indenting after this depth so deep threads don't get squeezed on phones.
const MAX_INDENT_DEPTH = 3
const INDENT = "ml-3 border-l border-border pl-3 sm:ml-5 sm:pl-4"

function timeAgo(value: Date) {
  const date = new Date(value)
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString("en-UG", { month: "short", day: "numeric", year: "numeric" })
}

export function CommentItem({
  comment,
  author,
  isPostAuthor = false,
  postAuthorId,
  depth = 0,
  onReply,
  onDelete,
  onDeleteReply,
  onReplyTo,
  repliesByParent,
  canModerateContent = false,
  isAcceptedAnswer = false,
  canAcceptAnswer = false,
  answerActionPending = false,
  onAcceptAnswer,
}: CommentItemProps) {
  const { user } = useAuth()
  const [votes, setVotes] = useState(comment.upvotes - comment.downvotes)
  const [vote, setVote] = useState<-1 | 0 | 1>((comment.myVote ?? 0) as -1 | 0 | 1)
  const [replying, setReplying] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [savedContent, setSavedContent] = useState(comment.content)
  const [content, setContent] = useState(comment.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const canEdit = user?.id === comment.authorId || canModerateContent
  const canDelete = canEdit
  const replies = repliesByParent.get(comment.id) ?? []

  useEffect(() => {
    setVotes(comment.upvotes - comment.downvotes)
    setVote((comment.myVote ?? 0) as -1 | 0 | 1)
    setSavedContent(comment.content)
    setContent(comment.content)
  }, [comment.content, comment.downvotes, comment.myVote, comment.upvotes])

  async function saveEdit() {
    setSaving(true)
    setError("")
    try {
      if (comment.parentId) await updateReply(comment.id, content)
      else await updateComment(comment.id, content)
      setSavedContent(content)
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
      const result = comment.parentId ? await voteReply(comment.id, value) : await voteComment(comment.id, value)
      setVotes(result.score)
      setVote(result.my_vote as -1 | 0 | 1)
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : "Could not save your vote.")
    }
  }

  const repliesIndent = depth < MAX_INDENT_DEPTH ? INDENT : ""

  return (
    <div
      className={cn(
        "min-w-0",
        isAcceptedAnswer ? "my-2 rounded-xl bg-secondary/5 p-3 ring-1 ring-secondary/30" : "py-4",
        depth > 0 && "py-3",
      )}
    >
      {/* Header */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <Link
          href={`/profile/${author.username}`}
          className="flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarImage src={author.avatar} alt="" />
            <AvatarFallback className="text-xs">{author.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="max-w-full break-all text-sm font-semibold text-foreground hover:underline">
            {author.username}
          </span>
        </Link>
        {isPostAuthor && (
          <Badge variant="outline" className="px-1.5 py-0 text-xs">
            OP
          </Badge>
        )}
        {isAcceptedAnswer && (
          <Badge variant="secondary" className="px-1.5 py-0 text-xs">
            <Check className="mr-1 h-3 w-3" aria-hidden="true" />
            Accepted answer
          </Badge>
        )}
        <span className="whitespace-nowrap text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
      </div>

      {/* Body */}
      {editing ? (
        <div className="mt-2 space-y-2">
          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={4}
            aria-label="Edit comment"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setContent(savedContent)
                setEditing(false)
              }}
              disabled={saving}
            >
              <X className="mr-1 h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button size="sm" onClick={saveEdit} disabled={saving || !content.trim()}>
              <Save className="mr-1 h-4 w-4" aria-hidden="true" />
              {saving ? "Saving…" : "Save edit"}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 max-w-prose whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
          {content}
        </p>
      )}

      {/* Actions */}
      {confirmingDelete ? (
        <div
          role="alertdialog"
          aria-label="Confirm delete"
          className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm"
        >
          <span className="text-destructive">
            Delete this {comment.parentId ? "reply" : "comment"}?
            {!comment.parentId && replies.length > 0 && " Its replies will be deleted too."}
          </span>
          <div className="ml-auto flex gap-1">
            <Button variant="ghost" size="sm" className="h-7" onClick={() => setConfirmingDelete(false)}>
              Keep
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="h-7"
              onClick={() => {
                setConfirmingDelete(false)
                onDelete?.()
              }}
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <div className="inline-flex items-center rounded-full bg-muted/60">
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-7 w-7 rounded-full", vote === 1 && "text-primary")}
              onClick={() => changeVote(1)}
              aria-label="Upvote"
              aria-pressed={vote === 1}
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="min-w-5 text-center text-sm font-medium tabular-nums" aria-label={`${votes} votes`}>
              {votes}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-7 w-7 rounded-full", vote === -1 && "text-accent")}
              onClick={() => changeVote(-1)}
              aria-label="Downvote"
              aria-pressed={vote === -1}
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="h-7 rounded-full px-2.5 text-muted-foreground hover:text-foreground"
            onClick={() => setReplying((value) => !value)}
            aria-expanded={replying}
          >
            <Reply className="mr-1 h-4 w-4" aria-hidden="true" />
            Reply
          </Button>

          {canAcceptAnswer && (
            <Button
              variant={isAcceptedAnswer ? "secondary" : "ghost"}
              size="sm"
              className="h-7 rounded-full px-2.5"
              onClick={() => onAcceptAnswer?.(comment.id)}
              disabled={answerActionPending}
              aria-pressed={isAcceptedAnswer}
            >
              <Check className="mr-1 h-4 w-4" aria-hidden="true" />
              {isAcceptedAnswer ? "Unmark answer" : "Accept answer"}
            </Button>
          )}

          {(canEdit || canDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                type="button"
                aria-label="More comment actions"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {canEdit && (
                  <DropdownMenuItem onSelect={() => setEditing(true)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirmingDelete(true)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}

      {replying && (
        <div className={cn("mt-3 min-w-0", INDENT)}>
          <CommentForm
            postId={comment.postId}
            parentId={comment.id}
            placeholder={`Reply to ${author.username}…`}
            onCancel={() => setReplying(false)}
            onSubmit={(content, media) => {
              onReply?.(content, media)
              setReplying(false)
            }}
          />
        </div>
      )}

      {replies.length > 0 && (
        <div className={cn("mt-1 min-w-0 divide-y divide-border/60", repliesIndent)}>
          {replies.map((reply) => {
            const replyAuthor = reply.author
            if (!replyAuthor) return null
            return (
              <CommentItem
                key={reply.id}
                comment={reply}
                author={replyAuthor}
                depth={depth + 1}
                postAuthorId={postAuthorId}
                isPostAuthor={postAuthorId ? reply.authorId === postAuthorId : false}
                onReply={(content, media) => onReplyTo?.(reply.id, content, media)}
                onReplyTo={onReplyTo}
                onDelete={() => onDeleteReply?.(reply.id)}
                onDeleteReply={onDeleteReply}
                repliesByParent={repliesByParent}
                canModerateContent={canModerateContent}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}