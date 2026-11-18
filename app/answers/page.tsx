import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, HelpCircle } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { PostCard } from "@/components/posts/post-card"
import { Button } from "@/components/ui/button"
import { communities, posts } from "@/lib/mock-data"

export const metadata: Metadata = {
  title: "Questions to answer | Meetula",
  description: "Find questions from Meetula communities you can access.",
}

const currentUserId = "1"

const accessibleCommunityIds = new Set(
  communities
    .filter((community) => {
      if (community.visibility !== "private") return true

      const hasRole =
        community.ownerId === currentUserId ||
        community.adminIds?.includes(currentUserId) ||
        community.moderatorIds?.includes(currentUserId)
      const hasAuthoredPost = posts.some(
        (post) => post.communityId === community.id && post.authorId === currentUserId,
      )

      return hasRole || hasAuthoredPost
    })
    .map((community) => community.id),
)

const questionPosts = posts
  .filter((post) => post.type === "question" && accessibleCommunityIds.has(post.communityId))
  .sort(
    (a, b) =>
      Number(Boolean(a.isAnswered)) - Number(Boolean(b.isAnswered)) ||
      b.createdAt.getTime() - a.createdAt.getTime(),
  )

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

            <div className="space-y-3">
              {questionPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {questionPosts.length === 0 && (
              <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
                <h2 className="mt-3 font-semibold">No questions yet</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  There are no questions in the communities you can access right now.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}
