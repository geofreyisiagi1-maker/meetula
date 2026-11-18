"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Compass, TrendingUp, Users, Bookmark, Clock, ChevronRight, ShieldCheck, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { communities } from "@/lib/mock-data"

const mainNavItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Compass, label: "Explore", href: "/communities" },
  { icon: HelpCircle, label: "Answer", href: "/answers" },
  { icon: TrendingUp, label: "Trending", href: "/?sort=trending" },
]

const userNavItems = [
  { icon: Bookmark, label: "Saved", href: "/saved" },
  { icon: Clock, label: "History", href: "/history" },
]

export function Sidebar() {
  const pathname = usePathname()
  const currentUserId = "1"
  const managedCommunities = communities.filter((community) => community.id === "1" || community.ownerId === currentUserId || community.adminIds?.includes(currentUserId) || community.moderatorIds?.includes(currentUserId))

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-border bg-sidebar p-4 lg:block">
      <nav className="space-y-6">
        {/* Main Navigation */}
        <div className="space-y-1">
          {mainNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </div>

        {/* User Section */}
        <div className="space-y-1">
          <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your Activity
          </h3>
          {userNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </div>

        {managedCommunities.length > 0 && (
          <div className="space-y-1">
            <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Manage communities</h3>
            {managedCommunities.map((community) => (
              <Link key={`manage-${community.id}`} href={`/c/${community.slug}`} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium", pathname === `/c/${community.slug}` ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/50")}>
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="truncate">Manage {community.name}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Communities */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Communities
            </h3>
            <Link
              href="/communities"
              className="text-xs text-primary hover:underline"
            >
              See all
            </Link>
          </div>
          {communities.slice(0, 6).map((community) => (
            <Link
              key={community.id}
              href={`/c/${community.slug}`}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === `/c/${community.slug}`
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <span className="text-lg">{community.icon}</span>
              <span className="truncate">{community.name}</span>
            </Link>
          ))}
          <Link
            href="/communities"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-sidebar-accent/50"
          >
            <Users className="h-5 w-5" />
            <span>Browse All</span>
            <ChevronRight className="ml-auto h-4 w-4" />
          </Link>
        </div>
      </nav>
    </aside>
  )
}
