"use client"

import { useState } from "react"
import { Pencil, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import type { Community } from "@/lib/types"
import { updateCommunity } from "@/lib/api"
import { CommunityRules } from "./community-rules"

export function CommunitySettings({ community }: { community: Community }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(community.name)
  const [description, setDescription] = useState(community.description)
  const [country, setCountry] = useState(community.country ?? "")
  const [profileImage, setProfileImage] = useState<File>()
  const [coverImage, setCoverImage] = useState<File>()
  const [rules, setRules] = useState((community.rules ?? []).join("\n"))
  const [visibility, setVisibility] = useState<"public" | "private">(community.visibility ?? "public")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const isOwner = community.owner?.username === "frontend-dev"

  if (!isOwner) return null

  async function saveChanges() {
    setSaving(true)
    setError("")
    try {
      await updateCommunity(community.slug, {
        name,
        description,
        country: country.trim(),
        rules: rules.split("\n").map((rule) => rule.trim()).filter(Boolean),
        visibility,
        profileImage,
        coverImage,
      })
      setEditing(false)
      window.location.reload()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save community settings.")
    } finally {
      setSaving(false)
    }
  }

  return <><section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Community settings</h2><p className="text-sm text-muted-foreground">Edit how your community appears to members.</p></div><Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}><Pencil className="mr-2 h-4 w-4" />{editing ? "Close" : "Edit info"}</Button></div>{editing && <div className="mt-4 space-y-4"><div className="space-y-2"><Label htmlFor="edit-community-name">Name</Label><Input id="edit-community-name" value={name} onChange={(event) => setName(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="edit-community-description">Description</Label><Textarea id="edit-community-description" value={description} onChange={(event) => setDescription(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="edit-community-country">Country (optional)</Label><Input id="edit-community-country" value={country} onChange={(event) => setCountry(event.target.value)} maxLength={100} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="edit-community-profile-image">Community image</Label><Input id="edit-community-profile-image" type="file" accept="image/*" onChange={(event) => setProfileImage(event.target.files?.[0])} /></div><div className="space-y-2"><Label htmlFor="edit-community-cover-image">Cover image</Label><Input id="edit-community-cover-image" type="file" accept="image/*" onChange={(event) => setCoverImage(event.target.files?.[0])} /></div></div><div className="space-y-2"><Label htmlFor="edit-community-rules">Rules (one per line)</Label><Textarea id="edit-community-rules" value={rules} onChange={(event) => setRules(event.target.value)} /></div><div className="space-y-2"><Label>Visibility</Label><div className="flex gap-2"><Button type="button" variant={visibility === "public" ? "default" : "outline"} onClick={() => setVisibility("public")}>Public</Button><Button type="button" variant={visibility === "private" ? "default" : "outline"} onClick={() => setVisibility("private")}>Private</Button></div></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button onClick={saveChanges} disabled={saving}><Save className="mr-2 h-4 w-4" />{saving ? "Saving…" : "Save changes"}</Button></div>}{!editing && <div className="mt-3 flex flex-wrap items-center gap-2"><Badge variant="secondary">{visibility === "private" ? "Private community" : "Public community"}</Badge><span className="text-sm text-muted-foreground">{name}{country ? ` · ${country}` : ""}</span></div>}<p className="mt-3 text-xs text-muted-foreground">Images upload to the configured backend image storage.</p></section><CommunityRules community={{ ...community, rules: rules.split("\n").map((rule) => rule.trim()).filter(Boolean) }} /></>
}
