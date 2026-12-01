"use client"

import { useEffect, useState } from "react"
import { PostCard } from "./post-card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Flame, Clock, TrendingUp, Star } from "lucide-react"
import { getPosts } from "@/lib/api"
import type { Post } from "@/lib/types"
import { LogoLoader } from "@/components/ui/logo-loader"
import { useAuth } from "@/components/auth/auth-provider"

type SortOption = "hot" | "new" | "top" | "rising"

interface PostFeedProps {
  communitySlug?: string
  showCommunity?: boolean
}

export function PostFeed({ communitySlug, showCommunity = true }: PostFeedProps) {
  const { user, loading: authLoading } = useAuth()
  const [sortBy, setSortBy] = useState<SortOption>("hot")
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    getPosts(undefined, sortBy === "new" ? "-created_at" : sortBy === "top" ? "-score" : "-created_at")
      .then((items) => {
        if (active) setFilteredPosts(communitySlug ? items.filter((post) => post.community?.slug === communitySlug) : items)
      })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load posts.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [authLoading, communitySlug, sortBy, user?.id])

  // Sort posts
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    const aVotes = a.upvotes - a.downvotes
    const bVotes = b.upvotes - b.downvotes
    
    switch (sortBy) {
      case "new":
        return b.createdAt.getTime() - a.createdAt.getTime()
      case "top":
        return bVotes - aVotes
      case "rising":
        // Simple rising algorithm: newer posts with good vote ratio
        const aScore = aVotes / (Date.now() - a.createdAt.getTime())
        const bScore = bVotes / (Date.now() - b.createdAt.getTime())
        return bScore - aScore
      case "hot":
      default:
        // Hot algorithm: combination of votes and recency
        const aHot = aVotes * 2 + a.commentCount - (Date.now() - a.createdAt.getTime()) / 3600000
        const bHot = bVotes * 2 + b.commentCount - (Date.now() - b.createdAt.getTime()) / 3600000
        return bHot - aHot
    }
  })

  return (
    <div className="space-y-4">
      {/* Sort Options */}
      {/* <Tabs value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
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
          <TabsTrigger value="rising" className="gap-1.5">
            <Star className="h-4 w-4" />
            <span className="hidden sm:inline">Rising</span>
          </TabsTrigger>
        </TabsList>
      </Tabs> */}

      {/* Posts */}
      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {loading && <LogoLoader message="Loading posts..." />}
      <div className="space-y-3">
        {sortedPosts.map((post) => (
          <PostCard key={post.id} post={post} showCommunity={showCommunity} />
        ))}
      </div>

      {!loading && !error && sortedPosts.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          <p>No posts yet. Be the first to share something!</p>
        </div>
      )}
    </div>
  )
}
