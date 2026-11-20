import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, MessageSquare, Share2, Bookmark, MoreHorizontal, Check, Flag, MapPin } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { VoteButtons } from "@/components/posts/vote-buttons"
import { PostMedia } from "@/components/posts/post-media"
import { PostEditor } from "@/components/posts/post-editor"
import { CommentList } from "@/components/comments/comment-list"
import { TrendingTopics } from "@/components/trending/trending-topics"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getPost, getPostComments } from "@/lib/api"
import type { Comment, Post } from "@/lib/types"

export const dynamic = "force-dynamic"

interface PostPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { id } = await params
  try {
    const post = await getPost(id)
    const description = post.content.replace(/\s+/g, " ").trim().slice(0, 160)
    const title = post.title
    const canonical = `/post/${post.slug ?? id}`
    return {
      title,
      description: description || `Join the discussion: ${title}`,
      alternates: { canonical },
      openGraph: {
        type: "article",
        title,
        description: description || `Join the discussion: ${title}`,
        url: canonical,
        images: post.imageUrls?.length ? post.imageUrls : ["/logo.png"],
        publishedTime: post.createdAt.toISOString(),
      },
      robots: { index: true, follow: true },
    }
  } catch {
    return {
      title: "Discussion",
      description: "Read and join conversations on Meetula.",
      robots: { index: false, follow: false },
    }
  }
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return "just now"
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  return date.toLocaleDateString("en-UG", { month: "short", day: "numeric", year: "numeric" })
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params
  let post: Post
  let postComments: Comment[]
  try {
    post = await getPost(id)
    postComments = await getPostComments(post.id)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load this post."
    return <main className="mx-auto max-w-2xl p-8 text-center"><h1 className="text-xl font-semibold">Post unavailable</h1><p role="alert" className="mt-2 text-sm text-muted-foreground">{message}</p></main>
  }

  const community = post.community

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          <div className="mx-auto w-full max-w-4xl px-3 py-4 sm:px-4">
            {/* Back Button */}
            <Link
              href={community ? `/c/${community.slug}` : "/"}
              className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {community?.name || "Home"}
            </Link>

            <div className="flex min-w-0 gap-4">
              {/* Main Content */}
              <div className="min-w-0 flex-1 space-y-4">
                <Card>
                  <CardContent className="p-0">
                    <div className="flex">
                      {/* Vote Section - Desktop */}
                      <div className="hidden sm:flex flex-col items-center justify-start bg-muted/30 p-4">
                        <VoteButtons postId={post.slug ?? post.id} initialVotes={post.upvotes - post.downvotes} initialVote={post.myVote} variant="vertical" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-4 sm:p-6">
                        {/* Header */}
                        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          <span>Posted by</span>
                          {(() => {
                            const author = post.author
                            return author ? (
                              <Link
                                href={`/profile/${author.username}`}
                                className="flex items-center gap-1.5 hover:text-foreground"
                              >
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={author.avatar} />
                                  <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                                    {author.displayName.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{author.username}</span>
                              </Link>
                            ) : null
                          })()}
                          <span>•</span>
                          <span>{formatTimeAgo(new Date(post.createdAt))}</span>
                          {community && (
                            <>
                              <span>•</span>
                              <Link href={`/c/${community.slug}`} className="font-medium hover:text-foreground">
                                c/{community.slug}
                              </Link>
                              {community.country && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                  {community.country}
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        <PostEditor post={post} />

                        {/* Title */}
                        <h1 className="mb-4 break-words text-xl font-bold text-foreground sm:text-2xl">
                          {post.type === "question" && (
                            <Badge variant="outline" className="mr-2 text-secondary border-secondary align-middle">
                              Q&A
                            </Badge>
                          )}
                          {post.title}
                        </h1>

                        {/* Content */}
                        {post.content && (
                          <div className="mb-4 text-foreground whitespace-pre-wrap">
                            {post.content}
                          </div>
                        )}

                        <PostMedia title={post.title} imageUrl={post.imageUrl} imageUrls={post.imageUrls} />

                        {/* Tags - Optional */}

                        {/* Actions */}
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-2 border-t border-border pt-4">
                          <div className="flex min-w-0 flex-wrap items-center gap-1">
                            {/* Vote Section - Mobile */}
                            <div className="sm:hidden">
                              <VoteButtons postId={post.slug ?? post.id} initialVotes={post.upvotes - post.downvotes} initialVote={post.myVote} variant="horizontal" size="sm" />
                            </div>

                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                              <MessageSquare className="mr-1.5 h-4 w-4" />
                              <span>{post.commentCount} Comments</span>
                            </Button>

                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                              <Share2 className="mr-1.5 h-4 w-4" />
                              <span className="hidden sm:inline">Share</span>
                            </Button>

                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                              <Bookmark className="mr-1.5 h-4 w-4" />
                              <span className="hidden sm:inline">Save</span>
                            </Button>
                          </div>

                          <DropdownMenu>
                            <DropdownMenuTrigger type="button" aria-label="More post actions" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                              <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Flag className="h-4 w-4 mr-2" />
                                Report
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Comments */}
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    <CommentList
                      comments={postComments}
                      postId={post.id}
                      postAuthorId={post.authorId}
                      communitySlug={community?.slug ?? ""}
                      isQuestion={post.type === "question"}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar - Desktop */}
              <aside className="hidden w-72 shrink-0 space-y-4 xl:block">
                <TrendingTopics />
              </aside>
            </div>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
