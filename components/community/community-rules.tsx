"use client"

import { useState } from "react"
import { BookOpen, Pencil, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import type { Community } from "@/lib/types"

const defaultRules = [
  "Be respectful and engage in good faith.",
  "Keep posts relevant to this community.",
  "No spam, harassment, hate speech, or harmful content.",
  "Protect people’s privacy and do not share personal information.",
]

export function CommunityRules({ community, canEdit = false }: { community: Community; canEdit?: boolean }) {
  const [editing, setEditing] = useState(false)
  const [rules, setRules] = useState((community.rules?.length ? community.rules : defaultRules).join("\n"))
  const visibleRules = rules.split("\n").map((rule) => rule.trim()).filter(Boolean)

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="shrink-0 rounded-xl bg-muted p-2.5"><BookOpen className="h-5 w-5" /></div>
          <div className="min-w-0"><h2 className="font-semibold">Community rules</h2><p className="break-words text-sm text-muted-foreground">Everyone who participates in {community.name} agrees to follow these rules.</p></div>
        </div>
        {canEdit && <Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}><Pencil className="mr-2 h-4 w-4" />{editing ? "Close" : "Edit rules"}</Button>}
      </div>
      {editing ? <div className="mt-4 space-y-3"><Textarea value={rules} onChange={(event) => setRules(event.target.value)} rows={7} placeholder="Add one rule per line" /><p className="text-xs text-muted-foreground">Add one rule per line. Meetula rules always apply as well.</p><Button onClick={() => setEditing(false)}><Save className="mr-2 h-4 w-4" />Save rules</Button></div> : <ol className="mt-4 space-y-2">{visibleRules.map((rule, index) => <li key={`${rule}-${index}`} className="flex gap-3 rounded-xl border border-border/60 p-3 text-sm"><Badge variant="secondary" className="h-6 min-w-6 justify-center rounded-full px-2">{index + 1}</Badge><span>{rule}</span></li>)}</ol>}
    </section>
  )
}

export { defaultRules }
