"use client"

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Link from "next/link"
import { Camera, Check, Loader2, Lock, Save } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const DEFAULT_AVATAR = "/meetula-default-avatar.png"
const MAX_AVATAR_BYTES = 5 * 1024 * 1024

const visibilityOptions = [
  {
    value: "public",
    title: "Public",
    description: "Anyone can view your posts and comments.",
  },
  {
    value: "hidden",
    title: "Hide posts and comments",
    description: "Only you can view your profile activity.",
  },
] as const

export function ProfileEditor() {
  const { user, loading, updateProfile } = useAuth()
  // The image already saved on the profile ("" means the default image).
  const [avatarUrl, setAvatarUrl] = useState("")
  // A new image the person picked but has not saved yet.
  const [avatarFile, setAvatarFile] = useState<File>()
  const [avatarPreview, setAvatarPreview] = useState("")
  const [avatarError, setAvatarError] = useState("")
  const [bio, setBio] = useState("")
  const [location, setLocation] = useState("")
  const [website, setWebsite] = useState("")
  const [activityVisibility, setActivityVisibility] = useState<"public" | "hidden">("public")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!user) return
    setAvatarUrl(user.avatar === DEFAULT_AVATAR ? "" : user.avatar)
    setBio(user.bio)
    setLocation(user.location)
    setWebsite(user.website)
    setActivityVisibility(user.activity_visibility)
  }, [user])

  // Preview the picked file, and release the temporary URL when it changes.
  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("")
      return
    }
    const url = URL.createObjectURL(avatarFile)
    setAvatarPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [avatarFile])

  // Only enable Save once something differs from what is stored.
  const dirty = useMemo(() => {
    if (!user) return false
    return (
      Boolean(avatarFile) ||
      avatarUrl !== (user.avatar === DEFAULT_AVATAR ? "" : user.avatar) ||
      bio !== user.bio ||
      location !== user.location ||
      website !== user.website ||
      activityVisibility !== user.activity_visibility
    )
  }, [user, avatarFile, avatarUrl, bio, location, website, activityVisibility])

  // Wraps a setter so that editing a field clears the "Profile saved" message.
  const edit = <T,>(setter: (value: T) => void) => (value: T) => {
    setSaved(false)
    setter(value)
  }

  function handleAvatarPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setAvatarError("Choose an image file (JPG, PNG or WebP).")
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("That image is larger than 5 MB. Choose a smaller one.")
      return
    }
    setAvatarError("")
    setSaved(false)
    setAvatarFile(file)
  }

  function removeAvatar() {
    setAvatarError("")
    setSaved(false)
    setAvatarFile(undefined)
    setAvatarUrl("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setSaved(false)
    try {
      await updateProfile({
        avatar: avatarUrl,
        avatarFile,
        bio,
        location,
        website,
        activity_visibility: activityVisibility,
      })
      setAvatarFile(undefined)
      setSaved(true)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your profile.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading your profile…
      </div>
    )
  }

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>{" "}
        to edit your profile.
      </p>
    )
  }

  const hasCustomAvatar = Boolean(avatarFile || avatarUrl)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile image */}
      <div className="space-y-2">
        <Label htmlFor="profile-avatar">Profile image</Label>
        <input
          ref={fileRef}
          id="profile-avatar"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleAvatarPick}
        />
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Choose a profile image"
            className="group relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar className="h-20 w-20 border border-border">
              <AvatarImage src={avatarPreview || avatarUrl || DEFAULT_AVATAR} alt="Profile image preview" />
              <AvatarFallback className="bg-primary text-2xl text-primary-foreground">
                {user.username.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
          </button>

          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="mr-2 h-4 w-4" aria-hidden="true" />
                {hasCustomAvatar ? "Change image" : "Choose image"}
              </Button>
              {hasCustomAvatar && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full text-muted-foreground"
                  onClick={removeAvatar}
                >
                  Remove
                </Button>
              )}
            </div>
            <p className="max-w-full truncate text-xs text-muted-foreground">
              {avatarFile ? avatarFile.name : "JPG, PNG or WebP, up to 5 MB."}
            </p>
          </div>
        </div>
        {avatarError && (
          <p role="alert" className="text-xs text-destructive">
            {avatarError}
          </p>
        )}
      </div>

      {/* Username */}
      <div className="space-y-2">
        <Label htmlFor="profile-display-name">Username</Label>
        <div className="relative">
          <Input
            id="profile-display-name"
            value={user.username}
            readOnly
            className="h-11 rounded-xl bg-muted/50 pr-9"
          />
          <Lock
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Your generated username is shown on your profile. Change it in Account settings.
        </p>
      </div>

      {/* Details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-location">Location</Label>
          <Input
            id="profile-location"
            value={location}
            maxLength={100}
            onChange={(event) => edit(setLocation)(event.target.value)}
            placeholder="Kampala, Uganda"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-website">Website</Label>
          <Input
            id="profile-website"
            type="url"
            value={website}
            onChange={(event) => edit(setWebsite)(event.target.value)}
            placeholder="https://example.com"
            className="h-11 rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile-bio">Bio</Label>
        <Textarea
          id="profile-bio"
          value={bio}
          onChange={(event) => edit(setBio)(event.target.value)}
          rows={5}
          placeholder="Tell people a little about yourself."
          className="resize-y rounded-xl leading-relaxed"
        />
      </div>

      {/* Activity visibility */}
      <fieldset className="rounded-2xl border border-border p-4 sm:p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">Posts and comments visibility</legend>
        <p className="mb-3 text-xs text-muted-foreground">
          Choose whether other people can see your profile activity.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {visibilityOptions.map((option) => {
            const selected = activityVisibility === option.value
            return (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-ring",
                  selected ? "border-primary bg-primary/5" : "border-border hover:border-foreground/20 hover:bg-muted/40",
                )}
              >
                <input
                  type="radio"
                  name="profile-activity-visibility"
                  value={option.value}
                  checked={selected}
                  onChange={() => edit(setActivityVisibility)(option.value)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">{option.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{option.description}</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button type="submit" className="rounded-full px-5" disabled={saving || !dirty}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          {saving ? "Saving…" : "Save profile"}
        </Button>
        {saved && (
          <p role="status" className="inline-flex items-center gap-1.5 text-sm text-green-700 dark:text-green-500">
            <Check className="h-4 w-4" aria-hidden="true" />
            Profile saved
          </p>
        )}
      </div>
    </form>
  )
}