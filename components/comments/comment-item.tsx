"use client"

import { useState } from "react"
import { ArrowUp, ArrowDown, Check, Reply, Trash2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { users } from "@/lib/mock-data"
import type { Comment, User } from "@/lib/types"
import { CommentForm } from "./comment-form"

interface CommentItemProps {
  comment: Comment
  author: User
  isPostAuthor?: boolean
  isQuestion?: boolean
  onReply?: (content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  onAccept?: () => void
  onDelete?: () => void
  onDeleteReply?: (id: string) => void
  onReplyTo?: (parentId: string, content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  replies?: Comment[]
}

function timeAgo(value: Date) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000))
  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function CommentItem({ comment, author, isPostAuthor = false, isQuestion = false, onReply, onAccept, onDelete, onDeleteReply, onReplyTo, replies = [] }: CommentItemProps) {
  const [votes, setVotes] = useState(comment.upvotes - comment.downvotes)
  const [vote, setVote] = useState<"up" | "down" | null>(null)
  const [replying, setReplying] = useState(false)
  const canDelete = comment.authorId === users[0]?.id

  const changeVote = (next: "up" | "down") => {
    if (vote === next) { setVote(null); setVotes((value) => value + (next === "up" ? -1 : 1)); return }
    setVotes((value) => value + (vote ? (next === "up" ? 2 : -2) : next === "up" ? 1 : -1))
    setVote(next)
  }

  return <div className={cn("min-w-0 rounded-lg py-3", comment.isAcceptedAnswer && "border border-secondary/30 bg-secondary/10 p-3")}>
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1"><Avatar className="h-6 w-6 shrink-0"><AvatarImage src={author.avatar} alt="" /><AvatarFallback>{author.displayName.charAt(0)}</AvatarFallback></Avatar><span className="max-w-full break-all text-sm font-medium">{author.username}</span>{isPostAuthor && <Badge variant="outline" className="text-xs">OP</Badge>}{comment.isAcceptedAnswer && <Badge className="bg-secondary text-secondary-foreground"><Check className="mr-1 h-3 w-3" /><span className="sm:hidden">Accepted</span><span className="hidden sm:inline">Accepted answer</span></Badge>}<span className="whitespace-nowrap text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span></div>
    <p className="my-2 whitespace-pre-wrap text-sm">{comment.content}</p>
    <div className="flex flex-wrap items-center gap-1"><Button variant="ghost" size="sm" className={cn("h-7 px-2", vote === "up" && "text-primary")} onClick={() => changeVote("up")}><ArrowUp className="h-4 w-4" /></Button><span className="min-w-6 text-center text-sm">{votes}</span><Button variant="ghost" size="sm" className={cn("h-7 px-2", vote === "down" && "text-accent")} onClick={() => changeVote("down")}><ArrowDown className="h-4 w-4" /></Button><Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setReplying((value) => !value)}><Reply className="mr-1 h-4 w-4" />Reply</Button>{isQuestion && isPostAuthor && !comment.isAcceptedAnswer && <Button variant="ghost" size="sm" className="h-7 px-2 text-secondary" onClick={onAccept}><Check className="mr-1 h-4 w-4" />Mark answered</Button>}{canDelete && <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={onDelete}><Trash2 className="mr-1 h-4 w-4" />Delete</Button>}</div>
    {replying && <div className="ml-3 mt-3 min-w-0 border-l-2 border-border pl-2 sm:ml-6 sm:pl-4"><CommentForm postId={comment.postId} parentId={comment.id} placeholder={`Reply to ${author.username}...`} onCancel={() => setReplying(false)} onSubmit={(content, media) => { onReply?.(content, media); setReplying(false) }} /></div>}
    {replies.length > 0 && <div className="ml-6 mt-2 space-y-2 border-l-2 border-border pl-4">{replies.map((reply) => { const replyAuthor = users.find((user) => user.id === reply.authorId); if (!replyAuthor) return null; return <CommentItem key={reply.id} comment={reply} author={replyAuthor} onReply={(content, media) => onReplyTo?.(reply.id, content, media)} onReplyTo={onReplyTo} onDelete={() => onDeleteReply?.(reply.id)} onDeleteReply={onDeleteReply} replies={[]} /> })}</div>}
  </div>
}

function ReplyPreview({ comment, onDelete }: { comment: Comment; onDelete?: () => void }) { const canDelete = comment.authorId === users[0]?.id; return <div className="flex items-start justify-between gap-2 rounded-md bg-muted/40 p-2 text-sm"><div><p className="whitespace-pre-wrap">{comment.content}</p><span className="text-xs text-muted-foreground">Reply</span></div>{canDelete && <Button variant="ghost" size="sm" className="h-7 px-2 text-destructive" onClick={onDelete} aria-label="Delete reply"><Trash2 className="h-3.5 w-3.5" /></Button>}</div> }
