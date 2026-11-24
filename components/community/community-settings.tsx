"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Pencil, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { Community } from "@/lib/types"
import { transferCommunityOwnership, updateCommunity } from "@/lib/api"
import { CountryCombobox } from "@/components/community/country-combobox"

export function CommunitySettings({ community }: { community: Community }) {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(community.name)
  const [description, setDescription] = useState(community.description)
  const [country, setCountry] = useState(community.country ?? "")
  const [profileImage, setProfileImage] = useState<File>()
  const [coverImage, setCoverImage] = useState<File>()
  const [visibility, setVisibility] = useState<"public" | "private">(community.visibility ?? "public")
  const [joinPolicy, setJoinPolicy] = useState<"open" | "approval">(
    community.joinPolicy ?? (community.visibility === "private" ? "approval" : "open"),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [newOwnerId, setNewOwnerId] = useState("")
  const [transferring, setTransferring] = useState(false)
  const [transferError, setTransferError] = useState("")
  const isOwner = String(user?.id) === community.ownerId
  const eligibleOwners = (community.members ?? []).filter((member) => member.id !== String(user?.id))

  if (!isOwner) return null

  async function saveChanges() {
    setSaving(true)
    setError("")
    try {
      await updateCommunity(community.slug, {
        name,
        description,
        country: country.trim(),
        rules: community.rules ?? [],
        visibility,
        joinPolicy,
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

  async function transferOwnership() {
    if (!newOwnerId || transferring) return
    if (!window.confirm("Transfer community ownership? You will lose owner controls and will need to leave separately if you want to leave the community.")) return

    setTransferring(true)
    setTransferError("")
    try {
      await transferCommunityOwnership(community.slug, newOwnerId)
      window.location.reload()
    } catch (transferFailure) {
      setTransferError(transferFailure instanceof Error ? transferFailure.message : "Could not transfer community ownership.")
      setTransferring(false)
    }
  }

  function changeVisibility(value: string) {
    if (value !== "public" && value !== "private") return
    setVisibility(value)
    if (value === "private") setJoinPolicy("approval")
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Community settings</h2>
          <p className="text-sm text-muted-foreground">Edit how your community appears to members.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full sm:w-auto"
          onClick={() => setEditing((value) => !value)}
        >
          <Pencil className="mr-2 h-4 w-4" />
          {editing ? "Close" : "Edit info"}
        </Button>
      </div>

      {editing && (
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-community-name">Name</Label>
            <Input id="edit-community-name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-community-description">Description</Label>
            <Textarea id="edit-community-description" value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 resize-y" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-community-country">Country</Label>
            <CountryCombobox
              id="edit-community-country"
              value={country}
              onChange={setCountry}
              placeholder="Choose a country"
              allLabel="Pan-African (no country)"
            />
            <p className="text-xs text-muted-foreground">Leave blank for a community serving people across Africa.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-community-profile-image">Community image</Label>
              <Input id="edit-community-profile-image" type="file" accept="image/*" onChange={(event) => setProfileImage(event.target.files?.[0])} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-community-cover-image">Cover image</Label>
              <Input id="edit-community-cover-image" type="file" accept="image/*" onChange={(event) => setCoverImage(event.target.files?.[0])} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Who can see it?</Label>
            <RadioGroup value={visibility} onValueChange={changeVisibility} className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40">
                <RadioGroupItem value="public" className="mt-0.5" />
                <span><span className="font-medium">Public</span><span className="mt-1 block text-sm text-muted-foreground">Anyone can find and view the community.</span></span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40">
                <RadioGroupItem value="private" className="mt-0.5" />
                <span><span className="font-medium">Private</span><span className="mt-1 block text-sm text-muted-foreground">Only members can view it; joining requires approval.</span></span>
              </label>
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label>Who can join?</Label>
            <RadioGroup
              value={joinPolicy}
              onValueChange={(value) => {
                if (value === "open" || value === "approval") setJoinPolicy(value)
              }}
              className="grid gap-3 sm:grid-cols-2"
            >
              <label className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${visibility === "private" ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted/40"}`}>
                <RadioGroupItem value="open" className="mt-0.5" disabled={visibility === "private"} />
                <span><span className="font-medium">Open to all</span><span className="mt-1 block text-sm text-muted-foreground">Anyone can join immediately.</span></span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40">
                <RadioGroupItem value="approval" className="mt-0.5" />
                <span><span className="font-medium">Requires approval</span><span className="mt-1 block text-sm text-muted-foreground">People request to join and moderators decide.</span></span>
              </label>
            </RadioGroup>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button onClick={saveChanges} disabled={saving} className="w-full sm:w-auto">
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      )}

      {!editing && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{visibility === "private" ? "Private community" : "Public community"}</Badge>
          <Badge variant="outline">{joinPolicy === "approval" ? "Approval to join" : "Open to join"}</Badge>
          <span className="text-sm text-muted-foreground">{name}{country ? ` · ${country}` : ""}</span>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Images upload to the configured backend image storage.</p>

      <div className="mt-6 border-t pt-5">
        <h3 className="font-semibold">Transfer ownership</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a current member to become the owner. You can leave the community after the transfer is complete.
        </p>
        {eligibleOwners.length > 0 ? (
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1 space-y-2">
              <Label htmlFor="new-community-owner">New owner</Label>
              <select
                id="new-community-owner"
                value={newOwnerId}
                onChange={(event) => setNewOwnerId(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select a community member</option>
                {eligibleOwners.map((member) => (
                  <option key={member.id} value={member.id}>{member.displayName} (@{member.username})</option>
                ))}
              </select>
            </div>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={transferOwnership}
              disabled={!newOwnerId || transferring}
            >
              {transferring ? "Transferring..." : "Transfer ownership"}
            </Button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Add at least one other member before transferring ownership.</p>
        )}
        {transferError && <p role="alert" className="mt-3 text-sm text-destructive">{transferError}</p>}
      </div>
    </section>
  )
}
