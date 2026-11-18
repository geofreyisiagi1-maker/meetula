"use client"

import Link from "next/link"
import { Eye, EyeOff, MessageSquare } from "lucide-react"
import { PostCard } from "@/components/posts/post-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getPostById } from "@/lib/mock-data"
import type { Comment, Post } from "@/lib/types"
import { useProfilePrivacy } from "./profile-privacy-context"

export function ProfileActivityTabs({ posts, comments }: { posts: Post[]; comments: Comment[] }) {
  const { isOwner, visibility } = useProfilePrivacy()
  const canViewActivity = isOwner || visibility === "public"

  if (!canViewActivity) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <EyeOff className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 font-semibold">Posts and comments are hidden</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            This member has chosen to keep their profile activity private.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {isOwner && (
        <div role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
          {visibility === "public" ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
          Your posts and comments are {visibility === "public" ? "public" : "hidden from other people"}.
        </div>
      )}
      <Tabs defaultValue="posts">
        <TabsList className="w-full justify-start bg-card border border-border">
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-4 space-y-3">
          {posts.length > 0 ? posts.map((post) => <PostCard key={post.id} post={post} />) : (
            <Card><CardContent className="py-12 text-center text-muted-foreground"><MessageSquare className="mx-auto mb-2 h-8 w-8 opacity-50" /><p>No posts yet</p></CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="comments" className="mt-4 space-y-3">
          {comments.length > 0 ? comments.map((comment) => {
            const parentPost = getPostById(comment.postId)
            return (
              <Card key={comment.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>{comment.createdAt.toLocaleDateString("en-UG", { month: "short", day: "numeric", year: "numeric" })}</span>
                    {comment.isAcceptedAnswer && <Badge variant="secondary">Accepted answer</Badge>}
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">{comment.content}</p>
                  {parentPost && <Link href={`/post/${parentPost.id}#comments`} className="text-sm font-medium text-primary hover:underline">In response to: {parentPost.title}</Link>}
                </CardContent>
              </Card>
            )
          }) : (
            <Card><CardContent className="py-12 text-center text-muted-foreground"><MessageSquare className="mx-auto mb-2 h-8 w-8 opacity-50" /><p>No comments yet</p></CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="saved" className="mt-4">
          <Card><CardContent className="py-12 text-center text-muted-foreground"><p>Saved posts are private</p></CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
