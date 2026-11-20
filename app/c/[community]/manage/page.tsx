import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityHeader } from "@/components/community/community-header"
import { CommunityManagement } from "@/components/community/community-management"
import { CommunitySettings } from "@/components/community/community-settings"
import { CommunityModeration } from "@/components/community/community-moderation"
import { CommunityJoinAccess } from "@/components/community/community-join-access"
import { CommunityRules } from "@/components/community/community-rules"
import { getCommunity } from "@/lib/api"
import type { Community } from "@/lib/types"

export const dynamic = "force-dynamic"

interface ManageCommunityPageProps {
  params: Promise<{ community: string }>
}

export default async function ManageCommunityPage({ params }: ManageCommunityPageProps) {
  const { community: slug } = await params
  let community: Community
  try {
    community = await getCommunity(slug)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load this community."
    return <main className="mx-auto max-w-2xl p-8 text-center"><h1 className="text-xl font-semibold">Community unavailable</h1><p role="alert" className="mt-2 text-sm text-muted-foreground">{message}</p></main>
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-4 sm:py-5">
            <CommunityHeader community={community} showJoinAction={false} />
            <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="min-w-0 rounded-2xl border border-border/70 bg-card p-3 shadow-sm lg:h-fit">
                <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:px-3">Manage community</p>
                <nav aria-label="Community management sections" className="flex gap-1 overflow-x-auto text-sm lg:flex-col lg:overflow-visible">
                  <a href="#overview" className="shrink-0 whitespace-nowrap rounded-lg bg-primary/10 px-3 py-2 font-medium text-primary">Overview</a>
                  <a href="#settings" className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted">Community info</a>
                  <a href="#rules" className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted">Rules</a>
                  <a href="#members" className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted">Members & moderators</a>
                  <a href="#moderation" className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted">Moderation</a>
                </nav>
              </aside>
              <section className="min-w-0 space-y-4">
                <div id="overview" className="rounded-2xl border border-primary/20 bg-primary/[0.05] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Admin workspace</p>
                  <h1 className="mt-1 text-2xl font-semibold">Manage {community.name}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">Everything you need to shape the community, support members, and keep conversations healthy.</p>
                </div>
                <div id="settings"> <CommunitySettings community={community} /></div>
                <div id="rules"><CommunityRules community={community} /></div>
                <CommunityJoinAccess community={community} />
                <div id="members"><CommunityManagement community={community} /></div>
                <div id="moderation"><CommunityModeration community={community} /></div>
              </section>
            </div>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}

export async function generateMetadata({ params }: ManageCommunityPageProps) {
  return { title: "Manage Community | Meetula" }
}
