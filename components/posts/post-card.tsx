"use client"

import Link from "next/link"
import Image from "next/image"
import { MessageSquare, Share2, Bookmark, MoreHorizontal, Check, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { VoteButtons } from "./vote-buttons"
import type { Post } from "@/lib/types"
import { users, communities } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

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
  const author = post.author ?? users.find((user) => user.id === post.authorId)
  const community = post.community ?? communities.find((item) => item.id === post.communityId)
  const score = post.upvotes - post.downvotes
  const postPath = `/post/${post.slug ?? post.id}`

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <CardContent className="p-0">
        <div className="flex">
          {/* Vote Section - Desktop */}
          <div className="hidden sm:flex flex-col items-center justify-start bg-muted/30 p-3">
            <VoteButtons postId={post.slug ?? post.id} initialVotes={score} initialVote={post.myVote} variant="vertical" />
          </div>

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
                <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                  {post.content}
                </p>
              )}
            </Link>

            {/* Image Preview */}
            {(post.imageUrls?.length || post.imageUrl) ? (
              <Link href={postPath} className={cn("mb-3 grid w-full gap-2", (post.imageUrls?.length ?? 0) > 1 || post.imageUrl ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1")}>
                {(post.imageUrls?.length ? post.imageUrls : [post.imageUrl]).filter(Boolean).slice(0, 4).map((image, index) => (
                  <div key={`${post.id}-image-${index}`} className="relative aspect-video overflow-hidden rounded-lg bg-muted">
                    <Image src={image as string} alt={`${post.title} image ${index + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </Link>
            ) : null}

            {/* Footer */}
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1">
                {/* Vote Section - Mobile */}
                <div className="sm:hidden">
                  <VoteButtons postId={post.slug ?? post.id} initialVotes={score} initialVote={post.myVote} variant="horizontal" size="sm" />
                </div>

                <Link href={`${postPath}#comments`}>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <MessageSquare className="mr-1.5 h-4 w-4" />
                    <span>{post.commentCount}</span>
                  </Button>
                </Link>

                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  <Share2 className="mr-1.5 h-4 w-4" />
                  <span className="hidden sm:inline">Share</span>
                </Button>

                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  <Bookmark className="mr-1.5 h-4 w-4" />
                  <span className="hidden sm:inline">Save</span>
                </Button>
              </div>

              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
