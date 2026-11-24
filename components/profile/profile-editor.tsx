"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Save } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function ProfileEditor() {
  const { user, loading, updateProfile } = useAuth()
  const [displayName, setDisplayName] = useState("")
  const [avatar, setAvatar] = useState("")
  const [bio, setBio] = useState("")
  const [location, setLocation] = useState("")
  const [website, setWebsite] = useState("")
  const [activityVisibility, setActivityVisibility] = useState<"public" | "hidden">("public")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    setDisplayName(user.display_name)
    setAvatar(user.avatar === "/meetula-default-avatar.png" ? "" : user.avatar)
    setBio(user.bio)
    setLocation(user.location)
    setWebsite(user.website)
    setActivityVisibility(user.activity_visibility)
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setSaved(false)
    try {
      await updateProfile({
        display_name: displayName,
        avatar,
        bio,
        location,
        website,
        activity_visibility: activityVisibility,
      })
      setSaved(true)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save your profile.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading your profile…</p>
  if (!user) return <p className="text-sm text-muted-foreground">Log in to edit your profile.</p>

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-display-name">Display name</Label>
          <Input id="profile-display-name" value={displayName} maxLength={80} onChange={(event) => setDisplayName(event.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-avatar">Profile image URL</Label>
          <Input id="profile-avatar" value={avatar} onChange={(event) => setAvatar(event.target.value)} placeholder="https://example.com/avatar.jpg" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="profile-location">Location</Label>
        <Input id="profile-location" value={location} maxLength={100} onChange={(event) => setLocation(event.target.value)} placeholder="Kampala, Uganda" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="profile-website">Website</Label>
        <Input id="profile-website" type="url" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https://example.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="profile-bio">Bio</Label>
        <Textarea id="profile-bio" value={bio} onChange={(event) => setBio(event.target.value)} rows={5} className="resize-y" />
      </div>
      <fieldset className="rounded-lg border border-border bg-card p-4">
        <legend className="px-1 text-sm font-semibold">Posts and comments visibility</legend>
        <p className="mb-3 text-xs text-muted-foreground">Choose whether other people can see your profile activity.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 hover:bg-muted/50">
            <input type="radio" name="profile-activity-visibility" value="public" checked={activityVisibility === "public"} onChange={() => setActivityVisibility("public")} className="mt-0.5 h-4 w-4 accent-primary" />
            <span><span className="block text-sm font-medium">Public</span><span className="mt-1 block text-xs text-muted-foreground">Anyone can view your posts and comments.</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 hover:bg-muted/50">
            <input type="radio" name="profile-activity-visibility" value="hidden" checked={activityVisibility === "hidden"} onChange={() => setActivityVisibility("hidden")} className="mt-0.5 h-4 w-4 accent-primary" />
            <span><span className="block text-sm font-medium">Hide posts and comments</span><span className="mt-1 block text-xs text-muted-foreground">Only you can view your profile activity.</span></span>
          </label>
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {saved && <p role="status" className="text-sm text-green-700">Profile saved.</p>}
      <Button type="submit" disabled={saving}>
        <Save className="mr-2 h-4 w-4" aria-hidden="true" />
        {saving ? "Saving..." : "Save profile"}
      </Button>
    </form>
  )
}
