"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Compass,
  HelpCircle,
  Home,
  Info,
  LifeBuoy,
  Plus,
  ScrollText,
  ShieldCheck,
  TrendingUp,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { cn } from "@/lib/utils"
import { getCommunities } from "@/lib/api"
import type { Community } from "@/lib/types"

interface NavItem {
  icon: LucideIcon
  label: string
  href: string
}

const mainNavItems: NavItem[] = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Compass, label: "Explore", href: "/communities" },
  { icon: HelpCircle, label: "Answer", href: "/answers" },
  { icon: TrendingUp, label: "Trending", href: "/?sort=trending" },
]

// Assumed routes: adjust these to match the pages you actually have.
const aboutItems: NavItem[] = [
  { icon: Info, label: "About Meetula", href: "/about" },
  { icon: ScrollText, label: "Site rules", href: "/rules" },
  { icon: LifeBuoy, label: "Help center", href: "/help" },
]

const legalItems = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
]

const linkBase =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
const linkIdle = "text-sidebar-foreground hover:bg-sidebar-accent/50"
const linkActive = "bg-sidebar-accent text-sidebar-accent-foreground"

export function Sidebar() {
  const pathname = usePathname()
  const { user } = useAuth()
  const userId = user?.id != null ? String(user.id) : ""
  const [communities, setCommunities] = useState<Community[]>([])
  const [communityError, setCommunityError] = useState("")

  useEffect(() => {
    if (!userId) {
      setCommunities([])
      setCommunityError("")
      return
    }

    let active = true
    setCommunities([])
    setCommunityError("")
    getCommunities()
      .then((items) => {
        if (active) setCommunities(items)
      })
      .catch((error: unknown) => {
        if (active) setCommunityError(error instanceof Error ? error.message : "Could not load managed communities.")
      })
    return () => {
      active = false
    }
  }, [userId])

  const managedCommunities = userId
    ? communities.filter(
        (community) =>
          community.ownerId === userId ||
          community.adminIds?.includes(userId) ||
          community.moderatorIds?.includes(userId),
      )
    : []

  // Links with a query string (like Trending) can't be matched from the pathname alone.
  const isActive = (href: string) => {
    if (href.includes("?")) return false
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <aside className="sidebar-scroll sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-border p-4 lg:block">
      <nav aria-label="Main" className="space-y-6">
        {/* Main navigation */}
        <div className="space-y-1">
          {mainNavItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(linkBase, active ? linkActive : linkIdle)}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}

          <Link
            href="/create"
            className="mt-3 flex items-center gap-3 rounded-lg border border-dashed border-border px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:border-primary hover:bg-sidebar-accent/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
            Create community
          </Link>
        </div>

        {/* Manage communities */}
        {managedCommunities.length > 0 && (
          <section aria-labelledby="manage-heading" className="space-y-1">
            <h3 id="manage-heading" className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
              Manage communities
            </h3>
            {managedCommunities.map((community) => {
              const href = `/c/${community.slug}/manage`
              const active = pathname === href
              return (
                <Link
                  key={`manage-${community.id}`}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(linkBase, active ? linkActive : linkIdle)}
                >
                  <ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate">{community.name}</span>
                </Link>
              )
            })}
          </section>
        )}

        {communityError && (
          <p role="alert" className="px-3 text-xs text-destructive">
            {communityError}
          </p>
        )}

        {/* About Meetula */}
        <section aria-labelledby="about-heading" className="space-y-1 border-t border-border pt-5">
          <h3 id="about-heading" className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
            About Meetula
          </h3>
          <p className="px-3 pb-2 text-xs leading-relaxed text-muted-foreground">
            A place to join communities, ask questions and share what you know with people near you and beyond.
          </p>
          {aboutItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(linkBase, active ? linkActive : linkIdle)}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </section>

        {/* Legal */}
        <footer className="space-y-2 px-3 pb-2 text-xs text-muted-foreground">
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {legalItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-foreground hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p>© {new Date().getFullYear()} Meetula</p>
        </footer>
      </nav>
    </aside>
  )
}