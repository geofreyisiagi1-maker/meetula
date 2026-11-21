"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { Save } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function UsernameSettings() {
  const { user, loading, updateUsername } = useAuth()
  const [username, setUsername] = useState(user?.username ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (user) setUsername(user.username)
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setSaved(false)
    try {
      const updatedUser = await updateUsername(username.trim().toLowerCase())
      setUsername(updatedUser.username)
      setSaved(true)
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not update your username.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your account…</p>
  }

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground underline">Log in</Link> to manage your username.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="account-username">Username</Label>
        <Input
          id="account-username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => {
            setUsername(event.target.value)
            setSaved(false)
          }}
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9_]{3,30}"
          title="Use 3–30 letters, numbers, or underscores."
          required
        />
        <p className="text-xs text-muted-foreground">
          Your username is unique and appears as @{user.username}. Use 3–30 letters, numbers, or underscores.
        </p>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {saved && <p role="status" className="text-sm text-green-700">Username updated.</p>}
      <Button type="submit" disabled={saving || username.trim().toLowerCase() === user.username}>
        <Save className="mr-2 h-4 w-4" aria-hidden="true" />
        {saving ? "Saving..." : "Save username"}
      </Button>
    </form>
  )
}
