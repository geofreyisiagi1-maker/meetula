"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, Bell, ChevronDown, User, Settings2, LogOut, HelpCircle, Plus, X } from "lucide-react"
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
import { cn } from "@/lib/utils"
import { getNotificationUnreadCount } from "@/lib/api"

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  className?: string
  inputClassName?: string
  autoFocus?: boolean
  onEscape?: () => void
}

function SearchField({ value, onChange, onSubmit, className, inputClassName, autoFocus, onEscape }: SearchFieldProps) {
  return (
    <form
      role="search"
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") onEscape?.()
      }}
      className={className}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search communities, countries, topics…"
          aria-label="Search Meetula"
          autoFocus={autoFocus}
          className={cn("h-10 w-full rounded-full pl-10", inputClassName)}
        />
      </div>
    </form>
  )
}

export function Header() {
  const router = useRouter()
  const { user, loading, signOut } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [signOutError, setSignOutError] = useState("")
  const [unreadCount, setUnreadCount] = useState<number | null>(null)
  const [notificationError, setNotificationError] = useState("")
  const displayName = user?.username ?? ""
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
    if (!query) return
    setSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  const headerError = signOutError || notificationError

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:gap-4 sm:px-4">
        {/* Logo */}
        <Link
          href="/"
          aria-label="Meetula home"
          className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image src="/logo.png" alt="" width={40} height={40} priority className="h-9 w-9 object-contain" />
          <span className="hidden text-xl font-bold tracking-tight text-foreground sm:inline">Meetula</span>
        </Link>

        {/* Search - desktop */}
        <SearchField
          value={search}
          onChange={setSearch}
          onSubmit={submitSearch}
          className="hidden max-w-md flex-1 md:block"
          inputClassName="border-transparent bg-muted/60 focus:border-primary focus:bg-background"
        />

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Search toggle - mobile */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full md:hidden"
            onClick={() => setSearchOpen((open) => !open)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
          </Button>

          {!loading && (
            <Button variant="ghost" size="sm" asChild className="hidden rounded-full md:inline-flex">
              <Link href="/answers" className="gap-1.5">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                Answer
              </Link>
            </Button>
          )}

          {!loading && user && (
            <>
              <Button size="sm" asChild className="hidden rounded-full md:inline-flex">
                <Link href="/create" className="gap-1.5">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create post
                </Link>
              </Button>

              <Button variant="ghost" size="icon" className="relative rounded-full" asChild>
                <Link
                  href="/notifications"
                  aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  {unreadCount !== null && unreadCount > 0 && (
                    <Badge className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-card bg-accent px-1 text-[0.65rem] font-semibold text-accent-foreground">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Link>
              </Button>
            </>
          )}

          {loading && <div className="h-8 w-8 animate-pulse rounded-full bg-muted" aria-hidden="true" />}

          {!loading &&
            (user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  type="button"
                  aria-label="Account menu"
                  className="inline-flex items-center gap-1 rounded-full p-1 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:pr-2"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={avatar} alt="" />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {displayName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground lg:inline" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-xs text-muted-foreground">Signed in as</p>
                    <p className="truncate text-sm font-semibold">@{user.username}</p>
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
                    className="flex items-center gap-2 text-destructive focus:text-destructive"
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
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button variant="ghost" size="sm" asChild className="rounded-full">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button size="sm" asChild className="rounded-full">
                  <Link href="/signup">Sign up</Link>
                </Button>
              </div>
            ))}
        </div>
      </div>

      {headerError && (
        <p role="alert" className="px-4 pb-2 text-right text-xs text-destructive">
          {headerError}
        </p>
      )}

      {/* Search - mobile */}
      {searchOpen && (
        <SearchField
          value={search}
          onChange={setSearch}
          onSubmit={submitSearch}
          onEscape={() => setSearchOpen(false)}
          autoFocus
          className="border-t border-border px-3 py-3 md:hidden"
          inputClassName="bg-muted/60"
        />
      )}
    </header>
  )
}