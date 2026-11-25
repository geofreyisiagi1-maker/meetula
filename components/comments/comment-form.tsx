"use client"

import { useEffect, useRef, useState } from "react"
import { Send, ImageIcon, Link2, X } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface CommentFormProps {
  postId: string
  parentId?: string
  placeholder?: string
  onSubmit?: (content: string, media?: { imageUrl?: string; linkUrl?: string }) => void
  onCancel?: () => void
}

export function CommentForm({
  postId: _postId,
  parentId: _parentId,
  placeholder = "Share your thoughts…",
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const { user } = useAuth()
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [linkUrl, setLinkUrl] = useState("")
  const [showLink, setShowLink] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Free the temporary preview URL when it changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
  }, [imageUrl])

  const canSubmit = Boolean(content.trim() || (showLink && linkUrl.trim()))

  const handleSubmit = () => {
    if (!canSubmit) return
    onSubmit?.(content, {
      imageUrl: imageUrl || undefined,
      linkUrl: showLink && linkUrl.trim() ? linkUrl.trim() : undefined,
    })
    setContent("")
    setImageUrl("")
    setLinkUrl("")
    setShowLink(false)
    if (fileRef.current) fileRef.current.value = ""
  }

  return (
    <div className="flex gap-3">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarImage src={user?.avatar} alt="" />
        <AvatarFallback>{(user?.displayName ?? user?.username ?? "?").charAt(0)}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 rounded-xl border border-input bg-muted/30 transition-colors focus-within:border-ring focus-within:bg-background focus-within:ring-2 focus-within:ring-ring/30">
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault()
              handleSubmit()
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          rows={2}
          className="min-h-[72px] resize-y border-0 bg-transparent px-3 pt-3 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
        />

        {imageUrl && (
          <div className="mx-3 mb-2 flex items-center gap-2 rounded-lg bg-muted p-2 text-sm">
            <ImageIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">Image attached</span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="ml-auto h-7 w-7"
              onClick={() => {
                setImageUrl("")
                if (fileRef.current) fileRef.current.value = ""
              }}
              aria-label="Remove image"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}

        {showLink && (
          <div className="mx-3 mb-2">
            <input
              type="url"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              placeholder="https://example.com"
              aria-label="Link URL"
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) setImageUrl(URL.createObjectURL(file))
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-2.5 text-muted-foreground hover:text-foreground"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach image"
            >
              <ImageIcon className="h-4 w-4 sm:mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline">Image</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-2.5 text-muted-foreground hover:text-foreground"
              onClick={() => setShowLink((value) => !value)}
              aria-expanded={showLink}
              aria-label="Add link"
            >
              <Link2 className="h-4 w-4 sm:mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline">Link</span>
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-1">
            {onCancel && (
              <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="button" size="sm" className="rounded-full" onClick={handleSubmit} disabled={!canSubmit}>
              <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}