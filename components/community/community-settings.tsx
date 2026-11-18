"use client"

import { useState } from "react"
import { Pencil, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import type { Community } from "@/lib/types"

export function CommunitySettings({ community }: { community: Community }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(community.name)
  const [description, setDescription] = useState(community.description)
  const [visibility, setVisibility] = useState<"public" | "private">(community.visibility ?? "public")
  const [profileImage, setProfileImage] = useState(community.profileImage ?? "")
  const [coverImage, setCoverImage] = useState(community.coverImage ?? community.banner ?? "")
  const [rulesText, setRulesText] = useState((community.rules ?? []).join("\n"))
  const isOwner = community.ownerId === "1" || community.id === "1"
  if (!isOwner) return null
  return <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Community settings</h2><p className="text-sm text-muted-foreground">Edit how your community appears to members.</p></div><Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}><Pencil className="mr-2 h-4 w-4" />{editing ? "Close" : "Edit info"}</Button></div>{editing && <div className="mt-4 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="edit-community-name">Name</Label><Input id="edit-community-name" value={name} onChange={(event) => setName(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="edit-community-profile">Profile image URL</Label><Input id="edit-community-profile" value={profileImage} onChange={(event) => setProfileImage(event.target.value)} /></div></div><div className="space-y-2"><Label htmlFor="edit-community-description">Description</Label><Textarea id="edit-community-description" value={description} onChange={(event) => setDescription(event.target.value)} /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="edit-community-cover">Cover image URL</Label><Input id="edit-community-cover" value={coverImage} onChange={(event) => setCoverImage(event.target.value)} /></div><div className="space-y-2"><Label>Visibility</Label><div className="flex gap-2"><Button type="button" variant={visibility === "public" ? "default" : "outline"} onClick={() => setVisibility("public")}>Public</Button><Button type="button" variant={visibility === "private" ? "default" : "outline"} onClick={() => setVisibility("private")}>Private</Button></div></div></div><Button onClick={() => setEditing(false)}><Save className="mr-2 h-4 w-4" />Save changes</Button></div>}{!editing && <div className="mt-3 flex flex-wrap items-center gap-2"><Badge variant="secondary">{visibility === "private" ? "Private community" : "Public community"}</Badge><span className="text-sm text-muted-foreground">{name}</span></div>}</section>
}
