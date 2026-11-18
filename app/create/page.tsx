"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ImagePlus, X, HelpCircle, MessageSquare } from "lucide-react"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityCombobox } from "@/components/community/community-combobox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { communities, getCommunityBySlug } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type PostType = "discussion" | "question"

function CreatePostForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedCommunity = searchParams.get("community")
  const [postType, setPostType] = useState<PostType>("discussion")
  const [communitySlug, setCommunitySlug] = useState(preselectedCommunity ?? "")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const selectedCommunity = communitySlug ? getCommunityBySlug(communitySlug) : null

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    files.forEach((file) => {
      if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) return
      const reader = new FileReader()
      reader.onloadend = () => setImagePreviews((current) => [...current, reader.result as string].slice(0, 8))
      reader.readAsDataURL(file)
    })
    event.target.value = ""
  }

  function removeImage(index: number) {
    setImagePreviews((current) => current.filter((_, imageIndex) => imageIndex !== index))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!communitySlug || title.trim().length < 5) return
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    alert("Post created! (Demo mode - posts aren't persisted)")
    router.push(`/c/${communitySlug}`)
  }

  const isValid = Boolean(communitySlug && title.trim().length >= 5)

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2 mb-4 gap-1"><Link href="/"><ArrowLeft className="h-4 w-4" />Back</Link></Button>
        <div className="rounded-lg border border-border bg-card p-4 sm:p-6">
          <h1 className="mb-6 text-xl font-bold text-foreground">Create a Post</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Community</Label>
              <CommunityCombobox value={communitySlug} onChange={setCommunitySlug} />
              {selectedCommunity && <p className="text-xs text-muted-foreground">{selectedCommunity.description}</p>}
              <p className="text-xs text-muted-foreground">Can&apos;t find one? <Link href="/communities" className="font-medium text-primary hover:underline">Create a community</Link></p>
            </div>
            <div className="space-y-2">
              <Label>Post Type</Label>
              <div className="flex gap-2">
                <Button type="button" variant={postType === "discussion" ? "default" : "outline"} size="sm" onClick={() => setPostType("discussion")} className={cn("flex-1 gap-2", postType === "discussion" && "bg-primary text-primary-foreground")}><MessageSquare className="h-4 w-4" />Discussion</Button>
                <Button type="button" variant={postType === "question" ? "default" : "outline"} size="sm" onClick={() => setPostType("question")} className={cn("flex-1 gap-2", postType === "question" && "bg-primary text-primary-foreground")}><HelpCircle className="h-4 w-4" />Question</Button>
              </div>
            </div>
            <div className="space-y-2"><Label htmlFor="title">{postType === "question" ? "Your Question" : "Title"}</Label><Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={postType === "question" ? "What would you like to know?" : "Give your post a title"} maxLength={300} /><p className="text-right text-xs text-muted-foreground">{title.length}/300</p></div>
            <div className="space-y-2"><Label htmlFor="content">{postType === "question" ? "Details (optional)" : "Content"}</Label><Textarea id="content" value={content} onChange={(event) => setContent(event.target.value)} placeholder={postType === "question" ? "Add more details..." : "What's on your mind?"} className="min-h-[150px] resize-none" /></div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><Label>Images (optional)</Label><span className="text-xs text-muted-foreground">{imagePreviews.length}/8 added</span></div>
              {imagePreviews.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{imagePreviews.map((preview, index) => <div key={`${preview}-${index}`} className="relative aspect-square overflow-hidden rounded-lg border border-border"><img src={preview} alt={`Upload preview ${index + 1}`} className="h-full w-full object-cover" /><Button type="button" variant="destructive" size="icon" aria-label={`Remove image ${index + 1}`} className="absolute right-1 top-1 h-6 w-6 rounded-full" onClick={() => removeImage(index)}><X className="h-3 w-3" /></Button></div>)}</div>}
              <div className="flex items-center gap-2"><Button type="button" variant="outline" size="sm" className="gap-2" disabled={imagePreviews.length >= 8} onClick={() => document.getElementById("image-upload")?.click()}><ImagePlus className="h-4 w-4" />Add images</Button><input id="image-upload" type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} /><span className="text-xs text-muted-foreground">Up to 8 images, 5MB each</span></div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-border pt-4"><Button type="button" variant="ghost" onClick={() => router.back()} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={!isValid || isSubmitting}>{isSubmitting ? "Posting..." : "Post"}</Button></div>
          </form>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <CreatePostForm />
    </Suspense>
  )
}
