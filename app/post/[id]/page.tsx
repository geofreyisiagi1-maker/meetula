import Link from "next/link";
import type { Metadata } from "next";
import {
  AlertCircle,
  ArrowLeft,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  Flag,
  MapPin,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { VoteButtons } from "@/components/posts/vote-buttons";
import { PostMedia } from "@/components/posts/post-media";
import { PostEditor } from "@/components/posts/post-editor";
import { CommentList } from "@/components/comments/comment-list";
import { TrendingTopics } from "@/components/trending/trending-topics";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getPost, getPostComments } from "@/lib/api";
import type { Comment, Post } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const post = await getPost(id);
    const description = post.content.replace(/\s+/g, " ").trim().slice(0, 160);
    const title = post.title;
    const canonical = `/post/${post.slug ?? id}`;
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
    };
  } catch {
    return {
      title: "Discussion",
      description: "Read and join conversations on Meetula.",
      robots: { index: false, follow: false },
    };
  }
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString("en-UG", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatFullDate(date: Date): string {
  return date.toLocaleString("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  let post: Post;
  let postComments: Comment[];
  try {
    post = await getPost(id);
    postComments = await getPostComments(post.id);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load this post.";
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">
          This post isn’t available
        </h1>
        <p role="alert" className="text-sm text-muted-foreground">
          {message}
        </p>
        <Button asChild variant="outline" size="sm" className="mt-2">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
      </main>
    );
  }

  const community = post.community;
  const author = post.author;
  const createdAt = new Date(post.createdAt);
  const commentLabel = `${post.commentCount} ${
    post.commentCount === 1 ? "comment" : "comments"
  }`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full min-w-0 max-w-5xl px-3 py-5 sm:px-6">
            {/* Back link */}
            <Link
              href={community ? `/c/${community.slug}` : "/"}
              className="group mb-5 inline-flex max-w-full items-center gap-2 rounded-full py-1 pr-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-accent">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate">
                Back to {community?.name || "home"}
              </span>
            </Link>

            <div className="flex min-w-0 items-start gap-8">
              {/* Main column */}
              <div className="min-w-0 flex-1 space-y-8">
                <article>
                  <Card className="overflow-hidden rounded-2xl border-border shadow-none">
                    <CardContent className="min-w-0 p-5 sm:p-8">
                      {/* Meta row */}
                      <header className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {author ? (
                            <Link
                              href={`/profile/${author.username}`}
                              className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              aria-label={`View ${author.username}'s profile`}
                            >
                              <Avatar className="h-10 w-10">
                                <AvatarImage
                                  src={author.avatar}
                                  alt=""
                                />
                                <AvatarFallback className="bg-primary text-sm text-primary-foreground">
                                  {author.displayName.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                            </Link>
                          ) : null}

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
                                <span className="font-semibold text-foreground">
                                  Deleted user
                                </span>
                              )}
                              <time
                                dateTime={createdAt.toISOString()}
                                title={formatFullDate(createdAt)}
                                className="text-muted-foreground"
                              >
                                {formatTimeAgo(createdAt)}
                              </time>
                            </div>

                            {community && (
                              <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                                <Link
                                  href={`/c/${community.slug}`}
                                  className="max-w-full truncate font-medium text-foreground/80 hover:text-foreground hover:underline"
                                >
                                  c/{community.slug}
                                </Link>
                                {community.country && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin
                                      className="h-3.5 w-3.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    {community.country}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <PostEditor post={post} />
                      </header>

                      {/* Title */}
                      <h1 className="mb-4 break-words text-2xl font-bold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere] sm:text-3xl">
                        {post.type === "question" && (
                          <Badge
                            variant="outline"
                            className="mr-2.5 border-secondary align-middle text-xs font-semibold text-secondary"
                          >
                            Q&A
                          </Badge>
                        )}
                        {post.title}
                      </h1>

                      {/* Body */}
                      {post.content && (
                        <div className="mb-5 max-w-prose whitespace-pre-wrap break-words text-base leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                          {post.content}
                        </div>
                      )}

                      <div className="mb-5 w-full min-w-0 max-w-full overflow-hidden rounded-xl">
                        <PostMedia
                          title={post.title}
                          imageUrl={post.imageUrl}
                          imageUrls={post.imageUrls}
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-border pt-4">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <VoteButtons
                            postId={post.slug ?? post.id}
                            initialVotes={post.upvotes - post.downvotes}
                            initialVote={post.myVote}
                            variant="horizontal"
                            size="sm"
                          />

                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-full text-muted-foreground hover:text-foreground"
                            aria-label={commentLabel}
                          >
                            <MessageSquare
                              className="mr-1.5 h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>{post.commentCount}</span>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-full text-muted-foreground hover:text-foreground"
                            aria-label="Share post"
                          >
                            <Share2
                              className="h-4 w-4 sm:mr-1.5"
                              aria-hidden="true"
                            />
                            <span className="hidden sm:inline">Share</span>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="rounded-full text-muted-foreground hover:text-foreground"
                            aria-label="Save post"
                          >
                            <Bookmark
                              className="h-4 w-4 sm:mr-1.5"
                              aria-hidden="true"
                            />
                            <span className="hidden sm:inline">Save</span>
                          </Button>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            type="button"
                            aria-label="More post actions"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <MoreHorizontal
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Flag className="mr-2 h-4 w-4" />
                              Report
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                </article>

                {/* Comments */}
                <section aria-labelledby="comments-heading" className="min-w-0">
                  <h2
                    id="comments-heading"
                    className="mb-4 px-1 text-lg font-semibold text-foreground"
                  >
                    {post.type === "question" ? "Answers" : "Discussion"}
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      {commentLabel}
                    </span>
                  </h2>
                  <Card className="overflow-hidden rounded-2xl border-border shadow-none">
                    <CardContent className="min-w-0 p-4 sm:p-6">
                      <div className="min-w-0 break-words [overflow-wrap:anywhere]">
                        <CommentList
                          comments={postComments}
                          postId={post.id}
                          postSlug={post.slug ?? post.id}
                          postAuthorId={post.authorId}
                          communitySlug={community?.slug ?? ""}
                          communityOwnerId={community?.ownerId}
                          communityModeratorIds={community?.moderatorIds}
                          isQuestion={post.type === "question"}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </section>
              </div>

              {/* Sidebar - Desktop */}
              <aside className="sticky top-20 hidden w-72 shrink-0 space-y-4 xl:block">
                <TrendingTopics />
              </aside>
            </div>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}