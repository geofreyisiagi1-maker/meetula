"use client"

import { useEffect, useState } from "react"
import { PostCard } from "@/components/posts/post-card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Flame, Clock, TrendingUp, HelpCircle } from "lucide-react"
import { getCommunityPosts } from "@/lib/api"
import type { Post } from "@/lib/types"
import { LogoLoader } from "@/components/ui/logo-loader"

type SortOption = "hot" | "new" | "top" | "questions"

interface CommunityFeedProps {
  communityId: string
}

export function CommunityFeed({ communityId }: CommunityFeedProps) {
  const [sortBy, setSortBy] = useState<SortOption>("hot")
  const [communityPosts, setCommunityPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    getCommunityPosts(communityId)
      .then((items) => { if (active) setCommunityPosts(items) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load community posts.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [communityId])

  // Filter and sort posts
  const sortedPosts = [...communityPosts]
    .filter((post) => {
      if (sortBy === "questions") return post.type === "question"
      return true
    })
    .sort((a, b) => {
      const votesA = a.upvotes - a.downvotes
      const votesB = b.upvotes - b.downvotes
      const createdAtA = new Date(a.createdAt).getTime()
      const createdAtB = new Date(b.createdAt).getTime()
      
      switch (sortBy) {
        case "new":
          return createdAtB - createdAtA
        case "top":
          return votesB - votesA
        case "questions":
        case "hot":
        default:
          const aHot = votesA * 2 + a.commentCount - (Date.now() - createdAtA) / 3600000
          const bHot = votesB * 2 + b.commentCount - (Date.now() - createdAtB) / 3600000
          return bHot - aHot
      }
    })

  return (
    <div className="space-y-4">
      {/* Sort Options */}
      <Tabs value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
        <TabsList className="w-full justify-start bg-card border border-border">
          <TabsTrigger value="hot" className="gap-1.5">
            <Flame className="h-4 w-4" />
            <span className="hidden sm:inline">Hot</span>
          </TabsTrigger>
          <TabsTrigger value="new" className="gap-1.5">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </TabsTrigger>
          <TabsTrigger value="top" className="gap-1.5">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Top</span>
          </TabsTrigger>
          <TabsTrigger value="questions" className="gap-1.5">
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Q&A</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Posts */}
      <div className="space-y-3">
        {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {loading && <LogoLoader message="Loading posts..." />}
        {sortedPosts.map((post) => (
          <PostCard key={post.id} post={post} showCommunity={false} />
        ))}
      </div>

      {!loading && !error && sortedPosts.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          <p>No posts yet in this community. Be the first to share something!</p>
        </div>
      )}
    </div>
  )
}
