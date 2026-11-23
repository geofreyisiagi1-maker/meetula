"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, Bell, ChevronDown, User, Settings2, LogOut, HelpCircle, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/auth/auth-provider"
import { getNotificationUnreadCount } from "@/lib/api"

export function Header() {
  const router = useRouter()
  const { user, loading, signOut } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [signOutError, setSignOutError] = useState("")
  const [unreadCount, setUnreadCount] = useState<number | null>(null)
  const [notificationError, setNotificationError] = useState("")
  const displayName = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username : ""
  const avatar = user ? "/meetula-default-avatar.png" : ""

  useEffect(() => {
    if (loading) return
    if (!user) {
      setUnreadCount(0)
      setNotificationError("")
      return
    }

    let active = true
    const refreshUnreadCount = () => {
      getNotificationUnreadCount()
        .then(({ unread_count }) => {
          if (active) {
            setUnreadCount(unread_count)
            setNotificationError("")
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setNotificationError(error instanceof Error ? error.message : "Could not load notification count.")
          }
        })
    }
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refreshUnreadCount()
    }

    refreshUnreadCount()
    const intervalId = window.setInterval(refreshUnreadCount, 60_000)
    window.addEventListener("focus", refreshUnreadCount)
    window.addEventListener("notifications:updated", refreshUnreadCount)
    document.addEventListener("visibilitychange", refreshWhenVisible)

    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener("focus", refreshUnreadCount)
      window.removeEventListener("notifications:updated", refreshUnreadCount)
      document.removeEventListener("visibilitychange", refreshWhenVisible)
    }
  }, [loading, user])

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
        {/* Logo */}
        <Link href="/" aria-label="Meetula home" className="flex shrink-0 items-center gap-2">
          <Image
            src="/logo.png"
            alt=""
            width={40}
            height={40}
            priority
            className="h-9 w-9 object-contain"
          />
          <span className="hidden text-xl font-bold text-foreground sm:inline">
            Meetula
          </span>
        </Link>

        {/* Search - Desktop */}
        <form onSubmit={submitSearch} className="hidden flex-1 max-w-md md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search communities, countries, topics..." className="w-full pl-9 bg-muted/50 border-transparent focus:border-primary focus:bg-background" aria-label="Search Meetula" />
          </div>
        </form>

        {/* Mobile Search Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search className="h-5 w-5" />
        </Button>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {!loading && <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
                <Link href="/answers" className="gap-1.5">
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  Answer
                </Link>
              </Button>}
          {!loading && user && (
            <>

              <Button size="sm" asChild className="hidden md:inline-flex">
                <Link href="/create" className="gap-1.5">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Post
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="relative" asChild>
                <Link
                  href="/notifications"
                  aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount !== null && unreadCount > 0 && (
                    <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent p-0 text-xs text-accent-foreground">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Link>
              </Button>
            </>
          )}

          {!loading && (user ? (
            <DropdownMenu>
              <DropdownMenuTrigger type="button" aria-label="Account menu" className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={avatar} alt={displayName} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="hidden h-4 w-4 lg:inline" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{displayName}</p>
                  <p className="text-xs text-muted-foreground">@{user.username}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={`/profile/${user.username}`} className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="flex items-center gap-2 text-destructive"
                  onSelect={(event) => {
                    event.preventDefault()
                    setSignOutError("")
                    signOut().catch((error: unknown) => {
                      setSignOutError(error instanceof Error ? error.message : "Could not sign out.")
                    })
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/signup">Sign up</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
      {signOutError && <p role="alert" className="mx-auto max-w-7xl px-4 pb-2 text-right text-xs text-destructive">{signOutError}</p>}
      {notificationError && <p role="alert" className="mx-auto max-w-7xl px-4 pb-2 text-right text-xs text-destructive">{notificationError}</p>}

      {/* Mobile Search Bar */}
      {searchOpen && (
        <form onSubmit={submitSearch} className="border-t border-border p-4 md:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search communities, countries, topics..." className="w-full pl-9" autoFocus aria-label="Search Meetula" />
          </div>
        </form>
      )}
    </header>
  )
}
