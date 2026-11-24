import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CommunityHeader } from "@/components/community/community-header"
import { CommunityManageNav } from "@/components/community/community-manage-nav"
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
              <CommunityManageNav />
              <section className="min-w-0 space-y-4">
                <div id="overview" className="scroll-mt-28 rounded-2xl border border-primary/20 bg-primary/[0.05] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Admin workspace</p>
                  <h1 className="mt-1 text-2xl font-semibold">Manage {community.name}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">Everything you need to shape the community, support members, and keep conversations healthy.</p>
                </div>
                <div id="settings" className="scroll-mt-28"><CommunitySettings community={community} /></div>
                <div id="rules" className="scroll-mt-28"><CommunityRules community={community} canEdit /></div>
                <div id="access" className="scroll-mt-28"><CommunityJoinAccess community={community} /></div>
                <div id="members" className="scroll-mt-28"><CommunityManagement community={community} /></div>
                <div id="moderation" className="scroll-mt-28"><CommunityModeration community={community} /></div>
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
