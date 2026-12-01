import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, HelpCircle } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { AnswersFeed } from "@/components/posts/answers-feed"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Questions to answer | Meetula",
  description: "Find questions from Meetula communities you can access.",
}

export default function AnswersPage() {
  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex gap-6">
          <Sidebar />
          <section className="min-w-0 flex-1" aria-labelledby="answers-heading">
            <div className="mb-5 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-primary">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm font-medium">Community Q&amp;A</span>
                </div>
                <h1 id="answers-heading" className="text-xl font-bold sm:text-2xl">Questions to answer</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Questions from communities you can access, with unanswered posts first.
                </p>
              </div>
              <Button asChild className="shrink-0 gap-2">
                <Link href="/create">
                  Create a post
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <AnswersFeed />
          </section>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}
