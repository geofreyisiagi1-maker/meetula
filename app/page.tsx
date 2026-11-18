// Meetula - Uganda's Community Platform
import Link from "next/link"
import { Plus } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { PostFeed } from "@/components/posts/post-feed"
import { TrendingTopics } from "@/components/trending/trending-topics"
import { Button } from "@/components/ui/button"
import { communities } from "@/lib/mock-data"

export default function HomePage() {
  const featuredCommunities = communities.slice(0, 6)

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />
      
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar - Desktop */}
          <Sidebar />
          
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Welcome Banner - Mobile & Desktop */}
            <div className="mb-6 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 p-4 sm:p-6">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground text-balance">
                Welcome to Meetula
              </h1>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                The Pearl of Africa&apos;s community platform. Discuss, share, and connect with fellow Ugandans.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link href="/create">
                    <Plus className="h-4 w-4 mr-1" />
                    Create Post
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/communities">
                    Browse Communities
                  </Link>
                </Button>
              </div>
            </div>

            {/* Quick Community Access - Mobile */}
            <div className="mb-4 lg:hidden">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                {featuredCommunities.map((community) => (
                  <Link
                    key={community.id}
                    href={`/c/${community.slug}`}
                    className="flex items-center gap-2 shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary/50 transition-colors"
                  >
                    <span>{community.icon}</span>
                    <span className="text-foreground">{community.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Post Feed */}
            <PostFeed />
          </div>

          {/* Right Sidebar - Desktop */}
          <div className="hidden xl:block w-72 shrink-0">
            <div className="sticky top-[72px] space-y-4">
              <TrendingTopics />
              
              {/* Join Community CTA */}
              <div className="rounded-lg border border-border bg-card p-4">
                <h3 className="font-semibold text-foreground mb-2">
                  Join the Conversation
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Share your thoughts, ask questions, and connect with Ugandans from all walks of life.
                </p>
                <Button asChild className="w-full">
                  <Link href="/create">Create a Post</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  )
}
