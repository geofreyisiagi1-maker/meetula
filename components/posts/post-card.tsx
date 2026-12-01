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
import { cn } from "@/lib/utils"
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

const footerButton =
  "rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"

export function PostCard({ post, showCommunity = true }: PostCardProps) {
  const { user } = useAuth()
  const [joining, setJoining] = useState(false)
  const [joinState, setJoinState] = useState<"idle" | "joined" | "pending">("idle")
  const [joinError, setJoinError] = useState("")
  const author = post.author ?? users.find((item) => item.id === post.authorId)
  const community = post.community ?? communities.find((item) => item.id === post.communityId)
  const isMember = Boolean(
    user && (
      String(user.id) === String(community?.ownerId)
      || community?.members?.some((member) => String(member.id) === String(user.id))
      || joinState === "joined"
    ),
  )
  const score = post.upvotes - post.downvotes
  const postPath = `/post/${post.slug ?? post.id}`
  const createdAt = new Date(post.createdAt)

  const images = (post.imageUrls?.length ? post.imageUrls : [post.imageUrl]).filter(
    (src): src is string => Boolean(src),
  )
  const visibleImages = images.slice(0, 4)
  const hiddenImageCount = images.length - visibleImages.length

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

  const joinButtonClass =
    "h-7 shrink-0 gap-1 rounded-full px-3 text-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"

  return (
    <Card className="overflow-hidden rounded-2xl border-border shadow-none transition-colors hover:border-foreground/20">
      <CardContent className="min-w-0 p-4 sm:p-5">
        {/* Header */}
        <header className="mb-3 flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {author ? (
              <Link
                href={`/profile/${author.username}`}
                className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`View ${author.username}'s profile`}
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={author.avatar} alt="" />
                  <AvatarFallback className="bg-primary text-sm text-primary-foreground">
                    {author.displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="text-sm">?</AvatarFallback>
              </Avatar>
            )}

            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm">
                {author ? (
                  <Link
                    href={`/profile/${author.username}`}
                    className="truncate font-semibold text-foreground hover:underline"
                  >
                    {author.username}
                  </Link>
                ) : (
                  <span className="font-semibold text-foreground">Anonymous member</span>
                )}
                <time
                  dateTime={createdAt.toISOString()}
                  title={createdAt.toLocaleString("en-UG", { dateStyle: "medium", timeStyle: "short" })}
                  className="text-muted-foreground"
                >
                  {formatTimeAgo(createdAt)}
                </time>
              </div>

              {showCommunity && community && (
                <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  <Link
                    href={`/c/${community.slug}`}
                    className="flex min-w-0 max-w-full items-center gap-1 font-medium text-foreground/80 hover:text-foreground hover:underline"
                  >
                    {community.icon && <span aria-hidden="true">{community.icon}</span>}
                    <span className="truncate">c/{community.slug}</span>
                  </Link>
                  {community.country && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {community.country}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {community && !isMember &&
            (user ? (
              <Button
                size="sm"
                variant="outline"
                className={joinButtonClass}
                onClick={handleJoin}
                disabled={joining || joinState === "pending"}
              >
                {joining ? "Joining…" : joinState === "pending" ? "Request sent" : "Join"}
              </Button>
            ) : (
              <Button size="sm" variant="outline" className={joinButtonClass} asChild>
                <Link href="/signin">
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Join</span>
                </Link>
              </Button>
            ))}
        </header>

        {/* Title & excerpt */}
        <Link href={postPath} className="group block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <h2 className="mb-1.5 break-words text-lg font-semibold leading-snug tracking-tight text-foreground [overflow-wrap:anywhere] group-hover:underline sm:text-xl">
            {post.type === "question" && (
              <Badge variant="outline" className="mr-2 border-secondary align-middle text-xs font-semibold text-secondary">
                Q&A
              </Badge>
            )}
            {post.title}
            {post.isAnswered && (
              <Badge className="ml-2 bg-secondary align-middle text-xs text-secondary-foreground">
                <Check className="mr-1 h-3 w-3" aria-hidden="true" />
                Answered
              </Badge>
            )}
          </h2>
          {post.content && (
            <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
              {post.content}
            </p>
          )}
        </Link>

        {/* Image preview */}
        {visibleImages.length === 1 && (
          <Link href={postPath} className="mt-3 block overflow-hidden rounded-xl bg-muted">
            <Image
              src={visibleImages[0]}
              alt={post.title}
              width={0}
              height={0}
              sizes="(min-width: 640px) 640px, 100vw"
              className="h-auto max-h-[28rem] w-full object-cover"
            />
          </Link>
        )}

        {visibleImages.length > 1 && (
          <Link
            href={postPath}
            className="mt-3 grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl"
          >
            {visibleImages.map((src, index) => {
              const isLead = visibleImages.length === 3 && index === 0
              const isLast = index === visibleImages.length - 1
              return (
                <div
                  key={`${post.id}-image-${index}`}
                  className={cn(
                    "relative bg-muted",
                    isLead ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]",
                  )}
                >
                  <Image
                    src={src}
                    alt={`${post.title} (image ${index + 1} of ${images.length})`}
                    fill
                    sizes="(min-width: 640px) 320px, 50vw"
                    className="object-cover"
                  />
                  {isLast && hiddenImageCount > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-semibold text-white">
                      +{hiddenImageCount}
                    </div>
                  )}
                </div>
              )
            })}
          </Link>
        )}

        {/* Footer */}
        <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            <VoteButtons
              postId={post.slug ?? post.id}
              initialVotes={score}
              initialVote={post.myVote}
              variant="horizontal"
              size="sm"
            />

            <Button
              variant="ghost"
              size="sm"
              className={footerButton}
              asChild
            >
              <Link
                href={`${postPath}#comments`}
                aria-label={`${post.commentCount} ${post.commentCount === 1 ? "comment" : "comments"}`}
              >
                <MessageSquare className="mr-1.5 h-4 w-4" aria-hidden="true" />
                <span>{post.commentCount}</span>
              </Link>
            </Button>

            <Button variant="ghost" size="sm" className={footerButton} aria-label="Share post">
              <Share2 className="h-4 w-4 sm:mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline">Share</span>
            </Button>

            <Button variant="ghost" size="sm" className={footerButton} aria-label="Save post">
              <Bookmark className="h-4 w-4 sm:mr-1.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save</span>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className={cn(footerButton, "h-8 w-8")}
            aria-label="More post actions"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {joinError && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {joinError}
          </p>
        )}
      </CardContent>
    </Card>
  )
}