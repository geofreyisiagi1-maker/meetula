"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Link as LinkIcon,
  Loader2,
  MapPin,
  Settings,
  UserCheck,
  UserPlus,
} from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProfileActivityTabs } from "@/components/profile/profile-activity-tabs"
import { ProfilePrivacyProvider } from "@/components/profile/profile-privacy-context"
import { getProfile, setUserFollow } from "@/lib/api"
import type { ProfileData } from "@/lib/types"

function getSafeWebsite(raw: string): { href: string; label: string } | null {
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    if (url.protocol !== "https:" && url.protocol !== "http:") return null
    return { href: url.toString(), label: url.hostname.replace(/^www\./, "") }
  } catch {
    return null
  }
}

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>()
  const { user } = useAuth()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [error, setError] = useState("")
  const [followPending, setFollowPending] = useState(false)
  const [followError, setFollowError] = useState("")

  useEffect(() => {
    let active = true
    setProfile(null)
    setError("")
    getProfile(username)
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load this profile.")
      })
    return () => {
      active = false
    }
  }, [username])

  if (!profile) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 p-8 text-center">
        {error ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">This profile isn’t available</h1>
            <p role="alert" className="text-sm text-muted-foreground">
              {error}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                Back to home
              </Link>
            </Button>
          </>
        ) : (
          <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Loading profile…
          </div>
        )}
      </main>
    )
  }

  const profileUser = profile.user
  const userPosts = profile.posts
  const userComments = profile.comments
  const userCommunities = profile.communities
  const isOwnProfile = String(user?.id) === profileUser.id
  const formatJoinDate = (date: Date) =>
    new Date(date).toLocaleDateString("en-UG", { month: "long", year: "numeric" })
  const website = profileUser.website ? getSafeWebsite(profileUser.website) : null

  const stats = [
    { label: "karma", value: (userPosts.length * 10).toLocaleString() },
    { label: "posts", value: userPosts.length.toLocaleString() },
    { label: "followers", value: profile.followersCount.toLocaleString() },
    { label: "following", value: profile.followingCount.toLocaleString() },
  ]

  const communitySubtitle = (community: (typeof userCommunities)[number]) =>
    community.ownerId === profileUser.id
      ? "Created by this member"
      : community.moderatorIds?.includes(profileUser.id)
        ? "Moderator"
        : `${community.memberCount.toLocaleString()} members`

  async function toggleFollow() {
    if (!user || !profile || followPending) return
    setFollowPending(true)
    setFollowError("")
    try {
      const result = await setUserFollow(profileUser.username, !profile.isFollowing)
      setProfile((current) =>
        current
          ? {
              ...current,
              isFollowing: result.following,
              followersCount: result.followers_count,
              followingCount: result.following_count,
              user: {
                ...current.user,
                isFollowing: result.following,
                followersCount: result.followers_count,
                followingCount: result.following_count,
              },
            }
          : current,
      )
    } catch (followFailure) {
      setFollowError(followFailure instanceof Error ? followFailure.message : "Could not update your follow.")
    } finally {
      setFollowPending(false)
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full min-w-0 max-w-5xl px-3 py-5 sm:px-6">
            {/* Back link */}
            <Link
              href="/"
              className="group mb-5 inline-flex max-w-full items-center gap-2 rounded-full py-1 pr-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-accent">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              Back to home
            </Link>

            <ProfilePrivacyProvider
              key={profileUser.id}
              isOwner={isOwnProfile}
              initialVisibility={profileUser.activityVisibility ?? "public"}
            >
              <div className="flex min-w-0 items-start gap-8">
                {/* Main content */}
                <div className="min-w-0 flex-1 space-y-6">
                  {/* Profile header */}
                  <Card className="overflow-hidden rounded-2xl border-border shadow-none">
                    <div className="h-28 bg-gradient-to-r from-primary/60 to-secondary/60 sm:h-36" aria-hidden="true" />

                    <CardContent className="px-4 pb-5 pt-0 sm:px-6">
                      {/* Avatar + primary action */}
                      <div className="-mt-12 flex items-end justify-between gap-3 sm:-mt-14">
                        <Avatar className="h-24 w-24 shrink-0 border-4 border-card sm:h-28 sm:w-28">
                          <AvatarImage src={profileUser.avatar} alt="" />
                          <AvatarFallback className="bg-primary text-3xl text-primary-foreground">
                            {profileUser.displayName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="pb-1">
                          {isOwnProfile ? (
                            <Button asChild variant="outline" size="sm" className="rounded-full">
                              <Link href="/settings">
                                <Settings className="mr-2 h-4 w-4" aria-hidden="true" />
                                Settings
                              </Link>
                            </Button>
                          ) : (
                            user && (
                              <Button
                                type="button"
                                variant={profile.isFollowing ? "outline" : "default"}
                                size="sm"
                                className="rounded-full"
                                onClick={toggleFollow}
                                disabled={followPending}
                                aria-pressed={profile.isFollowing}
                              >
                                {profile.isFollowing ? (
                                  <UserCheck className="mr-2 h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                                )}
                                {followPending ? "Saving…" : profile.isFollowing ? "Following" : "Follow"}
                              </Button>
                            )
                          )}
                        </div>
                      </div>

                      {followError && (
                        <p role="alert" className="mt-2 text-right text-sm text-destructive">
                          {followError}
                        </p>
                      )}

                      {/* Identity */}
                      <div className="mt-3 min-w-0">
                        <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere] sm:text-3xl">
                          {profileUser.displayName}
                        </h1>
                        <p className="text-muted-foreground">@{profileUser.username}</p>
                      </div>

                      {profileUser.bio && (
                        <p className="mt-3 max-w-prose whitespace-pre-wrap break-words leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                          {profileUser.bio}
                        </p>
                      )}

                      {/* Details */}
                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                        {profileUser.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {profileUser.location}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                          Joined {formatJoinDate(profileUser.joinedAt)}
                        </span>
                        {website && (
                          <a
                            href={website.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-w-0 items-center gap-1.5 text-primary hover:underline"
                          >
                            <LinkIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{website.label}</span>
                          </a>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-4 sm:flex sm:flex-wrap">
                        {stats.map((stat) => (
                          <div key={stat.label} className="flex items-baseline gap-1.5">
                            <span className="font-bold tabular-nums text-foreground">{stat.value}</span>
                            <span className="text-sm text-muted-foreground">{stat.label}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Communities - shown here below xl, where the sidebar is hidden */}
                  {userCommunities.length > 0 && (
                    <section aria-labelledby="communities-inline-heading" className="xl:hidden">
                      <h2 id="communities-inline-heading" className="mb-2 px-1 text-sm font-semibold text-foreground">
                        Communities
                      </h2>
                      <ul className="flex flex-wrap gap-2">
                        {userCommunities.map((community) => (
                          <li key={community.id} className="min-w-0 max-w-full">
                            <Link
                              href={`/c/${community.slug}`}
                              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span aria-hidden="true">{community.icon}</span>
                              <span className="truncate">{community.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <ProfileActivityTabs posts={userPosts} comments={userComments} />
                </div>

                {/* Sidebar - desktop */}
                {userCommunities.length > 0 && (
                  <aside className="sticky top-20 hidden w-72 shrink-0 space-y-4 xl:block">
                    <Card className="rounded-2xl border-border shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Communities</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-1">
                        {userCommunities.map((community) => (
                          <Link
                            key={community.id}
                            href={`/c/${community.slug}`}
                            className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="text-xl" aria-hidden="true">
                              {community.icon}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">{community.name}</p>
                              <p className="truncate text-xs text-muted-foreground">
                                {communitySubtitle(community)}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </CardContent>
                    </Card>
                  </aside>
                )}
              </div>
            </ProfilePrivacyProvider>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}