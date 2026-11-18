import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Rules & Regulations | Meetula",
  description: "Meetula's platform rules and community standards for respectful conversations across Africa.",
}

const rules = [
  ["Be respectful", "Disagree with ideas without attacking people. Harassment, threats, hate speech, and targeted abuse are not allowed."],
  ["Keep communities relevant", "Post in the right community and follow the community-specific rules set by its admins."],
  ["Share authentic contributions", "Do not spam, manipulate votes, impersonate others, or present copied work as your own."],
  ["Protect privacy", "Never share another person's private information, images, or personal details without permission."],
  ["No harmful or illegal content", "Content that promotes violence, exploitation, fraud, or illegal activity may be removed."],
  ["Help keep Meetula welcoming", "Report content that breaks these standards and support healthy, constructive conversations."],
]

export default function RulesPage() {
  return <main className="min-h-screen bg-background"><div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><Button asChild variant="ghost" className="mb-8"><Link href="/"><ArrowLeft className="mr-2 h-4 w-4" />Back to Meetula</Link></Button><div className="rounded-3xl border bg-card p-6 shadow-sm sm:p-10"><div className="mb-10 flex items-start gap-4"><div className="rounded-2xl bg-primary/10 p-3 text-primary"><ShieldCheck className="h-7 w-7" /></div><div><p className="text-sm font-semibold uppercase tracking-widest text-primary">Meetula standards</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Rules & regulations</h1><p className="mt-3 text-muted-foreground">A shared agreement for thoughtful, safe communities across Africa.</p></div></div><section className="space-y-4"><h2 className="text-xl font-semibold">Our community rules</h2>{rules.map(([title, description]) => <div key={title} className="flex gap-3 rounded-2xl border p-4"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p></div></div>)}</section><p className="mt-8 border-t pt-6 text-sm text-muted-foreground">By creating or joining a community, you agree to follow these rules and any additional rules published by that community.</p></div></div></main>
}
