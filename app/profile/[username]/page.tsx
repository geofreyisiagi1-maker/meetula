import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Calendar, MapPin, Link as LinkIcon, Award, MessageSquare } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { ProfileEditor } from "@/components/profile/profile-editor"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProfileActivityTabs } from "@/components/profile/profile-activity-tabs"
import { ProfilePrivacyProvider } from "@/components/profile/profile-privacy-context"
import { users, posts, comments, communities } from "@/lib/mock-data"

interface ProfilePageProps {
  params: Promise<{ username: string }>
}

export async function generateMetadata({ params }: ProfilePageProps) {
  const { username } = await params
  const user = users.find((item) => item.username === username)
  return { title: user ? `${user.displayName} (@${user.username}) | Meetula` : "Profile | Meetula", description: user?.bio ?? "Meetula community member profile." }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params
  const user = users.find((u) => u.username === username)

  if (!user) {
    notFound()
  }

  const userPosts = posts.filter((p) => p.authorId === user.id)
  const userComments = comments.filter((comment) => comment.authorId === user.id)
  const isOwnProfile = user.id === "1"
  // Demo membership is inferred from authored posts and community roles.
  const joinedCommunities = communities.filter((community) =>
    posts.some((post) => post.authorId === user.id && post.communityId === community.id),
  )
  const createdCommunities = communities.filter((community) => community.ownerId === user.id)
  const managedCommunities = communities.filter(
    (community) => community.adminIds?.includes(user.id) || community.moderatorIds?.includes(user.id),
  )
  const userCommunities = Array.from(
    new Map([...joinedCommunities, ...createdCommunities, ...managedCommunities].map((community) => [community.id, community])).values(),
  )

  const formatJoinDate = (date: Date) => {
    return date.toLocaleDateString("en-UG", { month: "long", year: "numeric" })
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

            <ProfilePrivacyProvider isOwner={isOwnProfile} initialVisibility={user.activityVisibility ?? "public"}>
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
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="text-3xl bg-primary text-primary-foreground">
                          {user.displayName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                      <div className="pt-14 pb-2">
                      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <h1 className="break-words text-xl font-bold text-foreground sm:text-2xl">{user.displayName}</h1>
                          <p className="text-muted-foreground">@{user.username}</p>
                        </div>
                      </div>

                      {user.bio && (
                        <p className="mt-3 text-foreground">{user.bio}</p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {user.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4" />
                            <span>{user.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          <span>Joined {formatJoinDate(user.joinedAt)}</span>
                        </div>
                        {user.website && (
                          <a
                            href={user.website}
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
                      </div>
                      {isOwnProfile && (
                        <div className="mt-4 border-t border-border pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">Manage your profile and activity visibility.</p>
                            <Button asChild variant="outline" size="sm"><Link href="/settings">Settings</Link></Button>
                          </div>
                          <div className="mt-3"><ProfileEditor user={user} /></div>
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
                            {community.ownerId === user.id ? "Created by you" : community.adminIds?.includes(user.id) ? "Admin" : community.moderatorIds?.includes(user.id) ? "Moderator" : `${community.memberCount.toLocaleString()} members`}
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
