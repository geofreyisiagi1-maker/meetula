import Link from "next/link"
import type { Metadata } from "next"
import { Plus } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityHeader } from "@/components/community/community-header"
import { CommunityFeed } from "@/components/community/community-feed"
import { CommunityJoinAccess } from "@/components/community/community-join-access"
import { CommunityRules } from "@/components/community/community-rules"
import { TrendingTopics } from "@/components/trending/trending-topics"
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

export default async function CommunityPage({ params }: CommunityPageProps) {
  const { community: communitySlug } = await params
  let community: Community
  try {
    community = await getCommunity(communitySlug)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load this community."
    return <main className="mx-auto max-w-2xl p-8 text-center"><h1 className="text-xl font-semibold">Community unavailable</h1><p role="alert" className="mt-2 text-sm text-muted-foreground">{message}</p></main>
  }

  const canManage = community.owner?.username === "frontend-dev"

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          <div className="mx-auto w-full max-w-4xl px-3 py-4 sm:px-4">
            {/* Community Header */}
            <CommunityHeader community={community} />
            {canManage && <div className="mt-3 flex justify-end"><Link href={`/c/${community.slug}/manage`}><Button variant="outline" size="sm">Manage community</Button></Link></div>}

            <section className="mt-4 space-y-4">
              <div className="rounded-2xl border border-border/70 bg-card p-4">
                <p className="text-sm font-medium">Welcome to {community.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">Read the community rules, join the conversation, and share posts with other members.</p>
              </div>
              <CommunityJoinAccess community={community} />
            </section>

            {/* Content Area */}
            <div className="mt-4 flex gap-4">
              {/* Main Feed */}
              <div className="flex-1 space-y-4">
                {/* Create Post CTA */}
                <Link href={`/create?community=${community.slug}`}>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Post in {community.name}
                  </Button>
                </Link>

                {/* Feed */}
                <CommunityFeed communityId={community.id} />
              </div>

              {/* Sidebar - Desktop */}
              <aside className="hidden w-72 shrink-0 space-y-4 xl:block">
                <CommunityRules community={community} />
                <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
                  <h2 className="font-semibold">Community moderators</h2>
                  <p className="mt-1 text-xs text-muted-foreground">People helping keep {community.name} welcoming.</p>
                  <div className="mt-3 space-y-2">
                    {(community.moderators ?? []).map((moderator) => {
                      return <div key={moderator.id} className="flex items-center gap-2 rounded-lg bg-muted/50 p-2"><div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{moderator.displayName.charAt(0)}</div><div className="min-w-0"><p className="truncate text-sm font-medium">{moderator.displayName}</p><p className="truncate text-xs text-muted-foreground">@{moderator.username}</p></div></div>
                    })}
                  </div>
                </section>
                <TrendingTopics />
              </aside>
            </div>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
