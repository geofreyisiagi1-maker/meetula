"use client"

import { useState } from "react"
import { Pencil, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { User } from "@/lib/types"
import { useProfilePrivacy } from "./profile-privacy-context"

export function ProfileEditor({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const [displayName, setDisplayName] = useState(user.displayName)
  const [bio, setBio] = useState(user.bio)
  const [avatar, setAvatar] = useState(user.avatar)
  const [location, setLocation] = useState(user.location ?? "")
  const { visibility, setVisibility } = useProfilePrivacy()

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
        {open ? "Close editor" : "Edit Profile"}
      </Button>
      {open && (
        <div id="profile-editor-panel" className="mt-3 rounded-xl border border-border/70 bg-muted/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-display-name">Display name</Label>
              <Input id="profile-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-avatar">Profile image URL</Label>
              <Input id="profile-avatar" value={avatar} onChange={(event) => setAvatar(event.target.value)} />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Label htmlFor="profile-location">Location</Label>
            <Input id="profile-location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Kampala, Uganda" />
          </div>
          <div className="mt-4 space-y-2">
            <Label htmlFor="profile-bio">Bio</Label>
            <Textarea id="profile-bio" value={bio} onChange={(event) => setBio(event.target.value)} />
          </div>

          <fieldset className="mt-5 rounded-lg border border-border bg-card p-4">
            <legend className="px-1 text-sm font-semibold">Posts and comments visibility</legend>
            <p className="mb-3 text-xs text-muted-foreground">Choose whether other people can see your profile activity.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 hover:bg-muted/50">
                <input
                  type="radio"
                  name="profile-activity-visibility"
                  value="public"
                  checked={visibility === "public"}
                  onChange={() => setVisibility("public")}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">Public</span>
                  <span className="mt-1 block text-xs text-muted-foreground">Anyone can view your posts and comments.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 hover:bg-muted/50">
                <input
                  type="radio"
                  name="profile-activity-visibility"
                  value="hidden"
                  checked={visibility === "hidden"}
                  onChange={() => setVisibility("hidden")}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">Hide posts and comments</span>
                  <span className="mt-1 block text-xs text-muted-foreground">Only you can view your profile activity.</span>
                </span>
              </label>
            </div>
          </fieldset>

          <Button type="button" className="mt-4" onClick={() => setOpen(false)}>
            <Save className="mr-2 h-4 w-4" aria-hidden="true" />
            Save profile
          </Button>
        </div>
      )}
    </div>
  )
}
