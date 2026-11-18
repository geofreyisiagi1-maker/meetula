import Link from "next/link"
import { notFound } from "next/navigation"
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
import { communities, users } from "@/lib/mock-data"

interface CommunityPageProps {
  params: Promise<{ community: string }>
}

export async function generateMetadata({ params }: CommunityPageProps) {
  const { community: slug } = await params
  const community = communities.find((item) => item.slug === slug)
  return { title: community ? `${community.name} | Meetula` : "Community | Meetula", description: community?.description ?? "Join the conversation on Meetula." }
}

export default async function CommunityPage({ params }: CommunityPageProps) {
  const { community: communitySlug } = await params
  const community = communities.find((c) => c.slug === communitySlug)

  if (!community) {
    notFound()
  }

  const currentUserId = "1"
  const canManage = community.ownerId === currentUserId || community.adminIds?.includes(currentUserId) || community.id === "1"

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
                    {(community.moderatorIds ?? ["2"]).map((id) => {
                      const moderator = users.find((user) => user.id === id)
                      if (!moderator) return null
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
