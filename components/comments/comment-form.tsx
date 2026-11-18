"use client"

import { useRef, useState } from "react"
import { Send, ImageIcon, Link2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { users } from "@/lib/mock-data"

interface CommentFormProps {
  postId: string
  parentId?: string
  placeholder?: string
  onSubmit?: (content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  onCancel?: () => void
}

export function CommentForm({ postId: _postId, parentId: _parentId, placeholder = "Share your thoughts...", onSubmit, onCancel }: CommentFormProps) {
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [linkUrl, setLinkUrl] = useState("")
  const [showLink, setShowLink] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const currentUser = users[0]

  const handleSubmit = () => {
    if (!content.trim() && !imageUrl) return
    onSubmit?.(content.trim(), { imageUrl: imageUrl || undefined, linkUrl: linkUrl || undefined })
    setContent("")
    setImageUrl("")
    setLinkUrl("")
    setShowLink(false)
  }

  return (
    <div className="flex gap-3">
      <Avatar className="h-8 w-8 shrink-0"><AvatarImage src={currentUser.avatar} alt="" /><AvatarFallback>{currentUser.displayName.charAt(0)}</AvatarFallback></Avatar>
      <div className="min-w-0 flex-1 space-y-2">
        <Textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder={placeholder} className="min-h-[80px] resize-none bg-muted/50" />
        {imageUrl && <div className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm"><ImageIcon className="h-4 w-4" /><span className="truncate">Image attached</span><Button type="button" size="icon" variant="ghost" className="ml-auto h-7 w-7" onClick={() => setImageUrl("")} aria-label="Remove image"><X className="h-4 w-4" /></Button></div>}
        {showLink && <input value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://example.com" className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring" />}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) setImageUrl(URL.createObjectURL(file)) }} />
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2"><div className="flex min-w-0 items-center gap-0.5"><Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={() => fileRef.current?.click()}><ImageIcon className="mr-1 h-4 w-4" />Image</Button><Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={() => setShowLink((value) => !value)}><Link2 className="mr-1 h-4 w-4" />Link</Button></div><div className="ml-auto flex items-center gap-1"><Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button><Button size="sm" onClick={handleSubmit} disabled={!content.trim() && !imageUrl}><Send className="mr-1.5 h-4 w-4" />Post</Button></div></div>
      </div>
    </div>
  )
}
