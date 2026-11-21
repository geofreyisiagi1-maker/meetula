"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Compass, Plus, Bell, User, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/auth-provider"

const navItems = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Compass, label: "Explore", href: "/communities" },
  { icon: HelpCircle, label: "Answer", href: "/answers" },
  { icon: Plus, label: "Create", accessibleLabel: "Create post", href: "/create", highlight: true },
  { icon: Bell, label: "Alerts", href: "/notifications" },
  { icon: User, label: "Profile", href: "/profile/sarah_kampala" },
]

export function MobileNav() {
  const pathname = usePathname()
  const { user } = useAuth()
  const visibleNavItems = user
    ? navItems
    : navItems.filter((item) => item.href === "/" || item.href === "/communities" || item.href === "/answers")

  return (
    <nav aria-label="Mobile navigation" className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex items-center justify-around">
        {visibleNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.accessibleLabel ?? item.label}
            aria-current={pathname === item.href ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[10px] transition-colors sm:text-xs",
              item.highlight
                ? "text-primary"
                : pathname === item.href
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full",
                item.highlight && "bg-primary text-primary-foreground"
              )}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className={cn("truncate", item.highlight && "font-medium")}>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
