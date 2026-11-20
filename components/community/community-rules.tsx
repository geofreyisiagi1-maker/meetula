"use client"

import { BookOpen } from "lucide-react"
import type { Community } from "@/lib/types"

export function CommunityRules({ community }: { community: Community; canEdit?: boolean }) {
  const rules = (community.rules ?? []).filter((rule) => rule.trim())
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="shrink-0 rounded-xl bg-muted p-2.5"><BookOpen className="h-5 w-5" /></div>
          <div className="min-w-0"><h2 className="font-semibold">Community rules</h2><p className="break-words text-sm text-muted-foreground">Everyone who participates in {community.name} agrees to follow these rules.</p></div>
        </div>
      </div>
      {rules.length > 0 ? <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">{rules.map((rule, index) => <li key={`${rule}-${index}`}>{rule}</li>)}</ol> : <p className="mt-4 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">This community has not added any rules yet.</p>}
    </section>
  )
}
