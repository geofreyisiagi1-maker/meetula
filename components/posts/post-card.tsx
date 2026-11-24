"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { MessageSquare, Share2, Bookmark, MoreHorizontal, Check, MapPin, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/components/auth/auth-provider"
import { VoteButtons } from "./vote-buttons"
import type { Post } from "@/lib/types"
import { users, communities } from "@/lib/mock-data"
import { joinCommunity } from "@/lib/api"

interface PostCardProps {
  post: Post
  showCommunity?: boolean
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return "just now"
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  return date.toLocaleDateString("en-UG", { month: "short", day: "numeric" })
}

export function PostCard({ post, showCommunity = true }: PostCardProps) {
  const { user } = useAuth()
  const [joining, setJoining] = useState(false)
  const [joinState, setJoinState] = useState<"idle" | "joined" | "pending">("idle")
  const [joinError, setJoinError] = useState("")
  const author = post.author ?? users.find((user) => user.id === post.authorId)
  const community = post.community ?? communities.find((item) => item.id === post.communityId)
  const isMember = Boolean(
    user && (
      user.id === community?.ownerId
      || community?.members?.some((member) => member.id === user.id)
      || joinState === "joined"
    ),
  )
  const score = post.upvotes - post.downvotes
  const postPath = `/post/${post.slug ?? post.id}`

  async function handleJoin() {
    if (!community || joining) return
    setJoining(true)
    setJoinError("")
    try {
      const result = await joinCommunity(community.slug)
      setJoinState(result.status === "pending" ? "pending" : "joined")
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : "Could not join this community.")
    } finally {
      setJoining(false)
    }
  }

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-0">
        <div className="flex">
          {/* Content */}
          <div className="min-w-0 flex-1 p-3 sm:p-4">
            {/* Header */}
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {showCommunity && community && (
                <>
                  <Link
                    href={`/c/${community.slug}`}
                    className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
                  >
                    <span>{community.icon}</span>
                    <span>c/{community.slug}</span>
                  </Link>
                  {community.country && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {community.country}
                    </span>
                  )}
                  <span>•</span>
                </>
              )}
              {author ? (
                <Link
                  href={`/profile/${author.username}`}
                  className="flex items-center gap-1.5 hover:text-foreground"
                >
                  <Avatar className="h-5 w-5">
                    <AvatarImage src={author.avatar} alt="" />
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {author.displayName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{author.username}</span>
                </Link>
              ) : (
                <span>Anonymous member</span>
              )}
              <span>•</span>
              <span>{formatTimeAgo(post.createdAt)}</span>

               {community && !isMember && (
                  user ? (
                    <Button
                      size="icon-sm"
                      variant="outline"
                      className="ml-auto h-5 w-auto gap-1 px-2 text-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      onClick={handleJoin}
                      disabled={joining || joinState === "pending"}
                    >
                      <span>{joining ? "Joining..." : joinState === "pending" ? "Pending" : "Join"}</span>
                    </Button>
                  ) : (
                    <Button
                      size="icon-sm"
                      variant="outline"
                      className="ml-auto h-5 w-auto gap-1 px-2 text-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      asChild
                    >
                      <Link href="/signin">
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Join</span>
                      </Link>
                    </Button>
                  )
                )}
            </div>

            {/* Title & Content */}
            <Link href={postPath} className="block">
              <h2 className="mb-2 text-lg font-semibold leading-snug text-foreground">
                {post.type === "question" && (
                  <Badge variant="outline" className="mr-2 text-secondary border-secondary">
                    Q&A
                  </Badge>
                )}
                {post.title}
                {post.isAnswered && (
                  <Badge className="ml-2 bg-secondary text-secondary-foreground">
                    <Check className="mr-1 h-3 w-3" />
                    Answered
                  </Badge>
                )}
              </h2>
              {post.content && (
                <p className="mb-3 line-clamp-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {post.content}
                </p>
              )}
            </Link>

            {/* Image Preview */}
            {/* Image Preview */}
{(post.imageUrls?.length || post.imageUrl) ? (
  <Link href={postPath} className="mb-3 flex w-full flex-col gap-2">
    {(post.imageUrls?.length ? post.imageUrls : [post.imageUrl])
      .filter(Boolean)
      .slice(0, 4)
      .map((image, index) => (
        <Image
          key={`${post.id}-image-${index}`}
          src={image as string}
          alt={`${post.title} image ${index + 1}`}
          width={0}
          height={0}
          sizes="(min-width: 640px) 640px, 100vw"
          className="h-auto w-full rounded-lg bg-muted"
        />
      ))}
  </Link>
) : null}

            {/* Footer */}
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1">
                <VoteButtons postId={post.slug ?? post.id} initialVotes={score} initialVote={post.myVote} variant="horizontal" size="sm" />

                <Link href={`${postPath}#comments`}>
                  <Button variant="ghost" size="sm" className="bg-muted/70 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                    <MessageSquare className="mr-1.5 h-4 w-4" />
                    <span>{post.commentCount}</span>
                  </Button>
                </Link>

                <Button variant="ghost" size="sm" className="bg-muted/70 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                  <Share2 className="mr-1.5 h-4 w-4" />
                  <span className="hidden sm:inline">Share</span>
                </Button>

                <Button variant="ghost" size="sm" className="bg-muted/70 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                  <Bookmark className="mr-1.5 h-4 w-4" />
                  <span className="hidden sm:inline">Save</span>
                </Button>
              </div>

              <Button variant="ghost" size="icon" className="h-8 w-8 bg-muted/70 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
            {joinError && <p role="alert" className="mt-2 text-xs text-destructive">{joinError}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
