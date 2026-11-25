import type { Metadata } from "next"
import Link from "next/link"
import { AlertCircle, ArrowLeft, ChevronDown, Plus } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityHeader } from "@/components/community/community-header"
import { CommunityFeed } from "@/components/community/community-feed"
import { CommunityJoinAccess } from "@/components/community/community-join-access"
import { CommunityManageLink } from "@/components/community/community-manage-link"
import { CommunityRules } from "@/components/community/community-rules"
import { TrendingTopics } from "@/components/trending/trending-topics"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { getCommunity } from "@/lib/api"
import type { Community } from "@/lib/types"

export const dynamic = "force-dynamic"

interface CommunityPageProps {
  params: Promise<{ community: string }>
}

export async function generateMetadata({ params }: CommunityPageProps): Promise<Metadata> {
  const { community: slug } = await params
  try {
    const community = await getCommunity(slug)
    const description = community.description.slice(0, 160)
    const title = `${community.name} Community`
    return {
      title,
      description,
      alternates: { canonical: `/c/${community.slug}` },
      openGraph: {
        type: "website",
        title,
        description,
        url: `/c/${community.slug}`,
        images: community.coverImage ? [{ url: community.coverImage, alt: `${community.name} cover` }] : ["/logo.png"],
      },
      robots: community.visibility === "private" ? { index: false, follow: false } : { index: true, follow: true },
    }
  } catch {
    return {
      title: "Community",
      description: "Explore communities and conversations on Meetula.",
      robots: { index: false, follow: false },
    }
  }
}

function ModeratorsCard({ community }: { community: Community }) {
  const moderators = community.moderators ?? []
  if (!moderators.length) return null

  return (
    <section
      aria-labelledby="moderators-heading"
      className="rounded-2xl border border-border bg-card p-4"
    >
      <h2 id="moderators-heading" className="font-semibold text-foreground">
        Moderators
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        People helping keep {community.name} welcoming.
      </p>
      <ul className="mt-3 space-y-1">
        {moderators.map((moderator) => (
          <li key={moderator.id}>
            <Link
              href={`/profile/${moderator.username}`}
              className="flex items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={moderator.avatar} alt="" />
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {moderator.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{moderator.displayName}</p>
                <p className="truncate text-xs text-muted-foreground">@{moderator.username}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function CommunityPage({ params }: CommunityPageProps) {
  const { community: communitySlug } = await params
  let community: Community
  try {
    community = await getCommunity(communitySlug)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load this community."
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">This community isn’t available</h1>
        <p role="alert" className="text-sm text-muted-foreground">
          {message}
        </p>
        <Button asChild variant="outline" size="sm" className="mt-2">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
      </main>
    )
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full min-w-0 max-w-5xl px-3 py-5 sm:px-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            <div>
            {/* Community header */}
            <CommunityHeader community={community} />
            <CommunityManageLink community={community} />

            <section aria-label="About this community" className="mt-5 space-y-4">
              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                <h2 className="text-base font-semibold text-foreground">Welcome to {community.name}</h2>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
                  Read the community rules, join the conversation, and share posts with other members.
                </p>
              </div>
              <CommunityJoinAccess community={community} />
            </section>

            {/* Main feed */}
              <div className="min-w-0 flex-1 space-y-4">
                {/* Create post */}
                <Link
                  href={`/create?community=${community.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground group-hover:text-foreground">
                    Create a post in {community.name}
                  </span>
                </Link>

                {/* Rules and moderators: the sidebar is hidden below xl, so offer them here */}
                <details className="group xl:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    Rules and moderators
                    <ChevronDown
                      className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="mt-3 space-y-4">
                    <CommunityRules community={community} />
                    <ModeratorsCard community={community} />
                  </div>
                </details>

                {/* Feed */}
                <CommunityFeed communityId={community.id} />
              </div>
            </div>

            

            {/* Content area */}
            <div className="mt-6 flex min-w-0 items-start gap-8">
              

              {/* Sidebar - desktop */}
              <aside className="sticky top-20 hidden w-72 shrink-0 space-y-4 xl:block">
                <CommunityRules community={community} />
                <ModeratorsCard community={community} />
                <TrendingTopics />
              </aside>
            </div>
            </div>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}