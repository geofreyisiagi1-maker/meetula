"use client"

import { useEffect, useState } from "react"
import { BookOpen, Plus, Trash2 } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Community } from "@/lib/types"
import { updateCommunity } from "@/lib/api"

interface CommunityRulesProps {
  community: Community
  canEdit?: boolean
}

export function CommunityRules({ community, canEdit = false }: CommunityRulesProps) {
  const { user } = useAuth()
  const [rules, setRules] = useState(community.rules ?? [])
  const [newRule, setNewRule] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const canManageRules = canEdit && String(user?.id) === community.ownerId

  useEffect(() => {
    setRules(community.rules ?? [])
  }, [community.rules])

  async function saveRules(updatedRules: string[]): Promise<boolean> {
    setSaving(true)
    setError("")
    try {
      const updatedCommunity = await updateCommunity(community.slug, {
        name: community.name,
        description: community.description,
        country: community.country ?? "",
        rules: updatedRules,
        visibility: community.visibility ?? "public",
        joinPolicy: community.joinPolicy ?? (community.visibility === "private" ? "approval" : "open"),
      })
      setRules(updatedCommunity.rules ?? updatedRules)
      return true
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update community rules.")
      return false
    } finally {
      setSaving(false)
    }
  }

  async function addRule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const rule = newRule.trim()
    if (!rule || saving) return

    if (await saveRules([...rules, rule])) setNewRule("")
  }

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <div className="shrink-0 rounded-xl bg-muted p-2.5">
          <BookOpen className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="font-semibold">Community rules</h2>
          <p className="break-words text-sm text-muted-foreground">
            Everyone who participates in {community.name} agrees to follow these rules.
          </p>
        </div>
      </div>

      {canManageRules && (
        <form onSubmit={addRule} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={newRule}
            onChange={(event) => setNewRule(event.target.value)}
            placeholder="Write a community rule"
            aria-label="New community rule"
            maxLength={500}
            disabled={saving}
          />
          <Button type="submit" disabled={saving || !newRule.trim()} className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add rule
          </Button>
        </form>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      {rules.length > 0 ? (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
          {rules.map((rule, index) => (
            <li key={`${rule}-${index}`} className="break-words pl-1">
              <div className="flex items-start justify-between gap-3">
                <span className="min-w-0 flex-1">{rule}</span>
                {canManageRules && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete rule ${index + 1}`}
                    className="h-8 w-8 shrink-0 text-destructive hover:text-destructive"
                    disabled={saving}
                    onClick={() => { void saveRules(rules.filter((_, ruleIndex) => ruleIndex !== index)) }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
          This community has not added any rules yet.
        </p>
      )}
    </section>
  )
}
