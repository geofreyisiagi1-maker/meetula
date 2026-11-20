"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Post } from "@/lib/types"
import { updatePost } from "@/lib/api"

export function PostEditor({ post }: { post: Post }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(post.title)
  const [content, setContent] = useState(post.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  if (post.author?.username !== "frontend-dev") return null

  async function save() {
    setSaving(true)
    setError("")
    try {
      await updatePost(post.slug ?? post.id, { title, content })
      setEditing(false)
      router.refresh()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update this post.")
    } finally {
      setSaving(false)
    }
  }

  return <div className="mb-3">
    {!editing ? <Button variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil className="mr-2 h-4 w-4" />Edit post</Button> : <div className="space-y-3 rounded-lg border p-3">
      <div className="space-y-2"><Label htmlFor={`post-title-${post.id}`}>Title</Label><Input id={`post-title-${post.id}`} maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor={`post-content-${post.id}`}>Content</Label><Textarea id={`post-content-${post.id}`} value={content} onChange={(event) => setContent(event.target.value)} rows={6} /></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setEditing(false)} disabled={saving}><X className="mr-1 h-4 w-4" />Cancel</Button><Button onClick={save} disabled={saving || title.trim().length === 0 || title.length > 200}><Save className="mr-1 h-4 w-4" />{saving ? "Saving…" : "Save"}</Button></div>
    </div>}
  </div>
}
