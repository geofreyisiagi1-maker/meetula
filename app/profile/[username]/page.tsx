"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { ArrowLeft, Calendar, MapPin, Link as LinkIcon, Award, MessageSquare, UserPlus, UserCheck } from "lucide-react"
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
      <main className="mx-auto max-w-2xl p-8 text-center">
        <h1 className="text-xl font-semibold">{error ? "Profile unavailable" : "Loading profile..."}</h1>
        {error && <p role="alert" className="mt-2 text-sm text-muted-foreground">{error}</p>}
      </main>
    )
  }

  const profileUser = profile.user
  const userPosts = profile.posts
  const userComments = profile.comments
  const userCommunities = profile.communities
  const isOwnProfile = String(user?.id) === profileUser.id
  const formatJoinDate = (date: Date) => date.toLocaleDateString("en-UG", { month: "long", year: "numeric" })

  async function toggleFollow() {
    if (!user || !profile || followPending) return
    setFollowPending(true)
    setFollowError("")
    try {
      const result = await setUserFollow(profileUser.username, !profile.isFollowing)
      setProfile((current) => current ? {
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
      } : current)
    } catch (followFailure) {
      setFollowError(followFailure instanceof Error ? followFailure.message : "Could not update your follow.")
    } finally {
      setFollowPending(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          <div className="mx-auto w-full max-w-4xl px-3 py-4 sm:px-4">
            {/* Back Button */}
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <ProfilePrivacyProvider key={profileUser.id} isOwner={isOwnProfile} initialVisibility={profileUser.activityVisibility ?? "public"}>
              <div className="flex min-w-0 gap-4">
              {/* Main Content */}
              <div className="min-w-0 flex-1 space-y-4">
                {/* Profile Header */}
                <Card>
                  {/* Banner */}
                  <div className="h-24 sm:h-32 bg-gradient-to-r from-primary/60 to-secondary/60 rounded-t-lg" />
                  
                  <CardContent className="relative pt-0">
                    {/* Avatar */}
                    <div className="absolute -top-12 left-4">
                      <Avatar className="h-24 w-24 border-4 border-card">
                        <AvatarImage src={profileUser.avatar} />
                        <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                          {profileUser.displayName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                      <div className="pt-14 pb-2">
                      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <h1 className="break-words text-xl font-bold text-foreground sm:text-2xl">{profileUser.displayName}</h1>
                          <p className="text-muted-foreground">@{profileUser.username}</p>
                        </div>
                        {!isOwnProfile && user && (
                          <Button type="button" variant={profile.isFollowing ? "outline" : "default"} onClick={toggleFollow} disabled={followPending}>
                            {profile.isFollowing ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                            {followPending ? "Saving..." : profile.isFollowing ? "Following" : "Follow"}
                          </Button>
                        )}
                      </div>
                      {followError && <p role="alert" className="mt-2 text-sm text-destructive">{followError}</p>}

                      {profileUser.bio && (
                        <p className="mt-3 break-words whitespace-pre-wrap text-foreground">{profileUser.bio}</p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {profileUser.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4" />
                            <span>{profileUser.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          <span>Joined {formatJoinDate(profileUser.joinedAt)}</span>
                        </div>
                        {profileUser.website && (
                          <a
                            href={profileUser.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-primary hover:underline"
                          >
                            <LinkIcon className="h-4 w-4" />
                            <span>Website</span>
                          </a>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="mt-4 flex flex-wrap gap-6 pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-primary" />
                          <span className="font-bold">{(userPosts.length * 10).toLocaleString()}</span>
                          <span className="text-muted-foreground">karma</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-5 w-5 text-muted-foreground" />
                          <span className="font-bold">{userPosts.length}</span>
                          <span className="text-muted-foreground">posts</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{profile.followersCount}</span>
                          <span className="text-muted-foreground">followers</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{profile.followingCount}</span>
                          <span className="text-muted-foreground">following</span>
                        </div>
                      </div>
                      {isOwnProfile && (
                        <div className="mt-4 border-t border-border pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">Manage your profile and activity visibility.</p>
                            <Button asChild variant="outline" size="sm"><Link href="/settings">Settings</Link></Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <ProfileActivityTabs posts={userPosts} comments={userComments} />
              </div>

              {/* Sidebar - Desktop */}
              <aside className="hidden w-72 shrink-0 space-y-4 xl:block">
                {/* User Communities */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Communities</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {userCommunities.map((community) => (
                      <Link
                        key={community.id}
                        href={`/c/${community.slug}`}
                        className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted transition-colors"
                      >
                        <span className="text-xl">{community.icon}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{community.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {community.ownerId === profileUser.id ? "Created by this member" : community.moderatorIds?.includes(profileUser.id) ? "Moderator" : `${community.memberCount.toLocaleString()} members`}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </CardContent>
                </Card>
              </aside>
              </div>
            </ProfilePrivacyProvider>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
