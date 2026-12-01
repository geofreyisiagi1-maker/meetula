"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ImagePlus, X, HelpCircle, MessageSquare } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Header } from "@/components/layout/header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityCombobox } from "@/components/community/community-combobox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { getCommunity } from "@/lib/api"
import { createPost } from "@/lib/api"
import type { Community } from "@/lib/types"
import { cn } from "@/lib/utils"
import { LogoLoader } from "@/components/ui/logo-loader"

type PostType = "discussion" | "question"

const MAX_IMAGES = 8
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MIN_TITLE_LENGTH = 5

const postTypes: { value: PostType; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "discussion", label: "Discussion", hint: "Share ideas or start a conversation", icon: MessageSquare },
  { value: "question", label: "Question", hint: "Ask the community and pick the best answer", icon: HelpCircle },
]

function CreatePostForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedCommunity = searchParams.get("community")
  const [postType, setPostType] = useState<PostType>("discussion")
  const [communitySlug, setCommunitySlug] = useState(preselectedCommunity ?? "")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [images, setImages] = useState<File[]>([])
  const [uploadNotice, setUploadNotice] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null)
  const [communityStatus, setCommunityStatus] = useState<"idle" | "loading" | "ready" | "error">("idle")
  const [error, setError] = useState("")
  const fileRef = useRef<HTMLInputElement>(null)
  const previewsRef = useRef<string[]>([])

  useEffect(() => {
    let active = true
    if (!communitySlug) {
      setSelectedCommunity(null)
      setCommunityStatus("idle")
      return
    }
    setCommunityStatus("loading")
    getCommunity(communitySlug)
      .then((community) => {
        if (!active) return
        setSelectedCommunity(community)
        setCommunityStatus("ready")
      })
      .catch(() => {
        if (!active) return
        setSelectedCommunity(null)
        setCommunityStatus("error")
      })
    return () => {
      active = false
    }
  }, [communitySlug])

  // Keep a copy of the preview URLs so they can be released when leaving the page.
  useEffect(() => {
    previewsRef.current = imagePreviews
  }, [imagePreviews])
  useEffect(() => {
    return () => previewsRef.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    const acceptable = files.filter((file) => file.type.startsWith("image/") && file.size <= MAX_IMAGE_BYTES)
    const validFiles = acceptable.slice(0, MAX_IMAGES - images.length)
    const skipped = files.length - validFiles.length

    setUploadNotice(
      skipped > 0
        ? `${skipped} ${skipped === 1 ? "file was" : "files were"} skipped. Images only, up to 5 MB each, ${MAX_IMAGES} in total.`
        : "",
    )
    // Previews are created synchronously so they always stay in the same order as the files.
    setImages((current) => [...current, ...validFiles])
    setImagePreviews((current) => [...current, ...validFiles.map((file) => URL.createObjectURL(file))])
    event.target.value = ""
  }

  function removeImage(index: number) {
    const removed = imagePreviews[index]
    if (removed) URL.revokeObjectURL(removed)
    setImagePreviews((current) => current.filter((_, imageIndex) => imageIndex !== index))
    setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))
    setUploadNotice("")
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!communitySlug || !selectedCommunity || title.trim().length < MIN_TITLE_LENGTH) return
    setIsSubmitting(true)
    setError("")
    try {
      const post = await createPost({
        communityId: selectedCommunity.id,
        communitySlug,
        type: postType,
        title: title.trim(),
        content,
        images,
      })
      router.push(`/post/${post.slug}`)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create post.")
      setIsSubmitting(false)
    }
  }

  const titleTooShort = title.trim().length > 0 && title.trim().length < MIN_TITLE_LENGTH
  const isValid = Boolean(communitySlug && title.trim().length >= MIN_TITLE_LENGTH)
  const canSubmit = isValid && Boolean(selectedCommunity) && !isSubmitting

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-3 py-5 sm:px-6">
        <Link
          href="/"
          className="group mb-5 inline-flex items-center gap-2 rounded-full py-1 pr-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-accent">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </span>
          Back
        </Link>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Create a post</h1>
          <p className="mt-1 text-sm text-muted-foreground">Share something with a community.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-7">
            {/* Community */}
            <div className="space-y-2">
              <Label>Community</Label>
              <CommunityCombobox value={communitySlug} onChange={setCommunitySlug} />

              {communityStatus === "loading" && (
                <p className="text-xs text-muted-foreground" role="status">
                  Loading community…
                </p>
              )}
              {communityStatus === "error" && (
                <p role="alert" className="text-xs text-destructive">
                  Could not load this community. Pick another one.
                </p>
              )}
              {selectedCommunity && (
                <div className="flex items-start gap-3 rounded-xl bg-muted/50 p-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-lg"
                    aria-hidden="true"
                  >
                    {selectedCommunity.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{selectedCommunity.name}</p>
                    <p className="line-clamp-2 whitespace-pre-wrap break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">
                      {selectedCommunity.description}
                    </p>
                  </div>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Can&apos;t find one?{" "}
                <Link href="/communities/create" className="font-medium text-primary hover:underline">
                  Create a community
                </Link>
              </p>
            </div>

            {/* Post type */}
            <div className="space-y-2">
              <Label id="post-type-label">Post type</Label>
              <div role="radiogroup" aria-labelledby="post-type-label" className="grid gap-2 sm:grid-cols-2">
                {postTypes.map((type) => {
                  const selected = postType === type.value
                  return (
                    <button
                      key={type.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPostType(type.value)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-foreground/20 hover:bg-muted/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        )}
                      >
                        <type.icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-foreground">{type.label}</span>
                        <span className="block text-xs text-muted-foreground">{type.hint}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">{postType === "question" ? "Your question" : "Title"}</Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={postType === "question" ? "What would you like to know?" : "Give your post a title"}
                maxLength={200}
                aria-invalid={titleTooShort}
                aria-describedby="title-help"
                className="h-11 rounded-xl"
              />
              <div id="title-help" className="flex items-center justify-between gap-3 text-xs">
                <span className={titleTooShort ? "text-destructive" : "text-muted-foreground"}>
                  {titleTooShort ? `Use at least ${MIN_TITLE_LENGTH} characters.` : ""}
                </span>
                <span className="text-muted-foreground tabular-nums">{title.length}/200</span>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">{postType === "question" ? "Details (optional)" : "Content"}</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={postType === "question" ? "Add more details…" : "What's on your mind?"}
                className="min-h-[180px] resize-y rounded-xl leading-relaxed"
              />
            </div>

            {/* Images */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <Label>Images (optional)</Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {imagePreviews.length}/{MAX_IMAGES} added
                </span>
              </div>

              {imagePreviews.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {imagePreviews.map((preview, index) => (
                    <li
                      key={preview}
                      className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preview}
                        alt={`Upload preview ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute right-1.5 top-1.5 h-7 w-7 rounded-full"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <input
                ref={fileRef}
                id="image-upload"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                disabled={imagePreviews.length >= MAX_IMAGES}
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center gap-1 rounded-xl border border-dashed border-border px-4 py-5 text-center transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <ImagePlus className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">Add images</span>
                <span className="text-xs text-muted-foreground">
                  Up to {MAX_IMAGES} images, 5 MB each
                </span>
              </button>

              {uploadNotice && (
                <p role="status" className="text-xs text-muted-foreground">
                  {uploadNotice}
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="text-xs text-muted-foreground">
                {!canSubmit && !isSubmitting ? "Choose a community and add a title to post." : ""}
              </p>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  onClick={() => router.back()}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full px-6" disabled={!canSubmit}>
                  {isSubmitting ? "Posting…" : "Post"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<LogoLoader fullScreen message="Loading post composer..." />}>
      <CreatePostForm />
    </Suspense>
  )
}