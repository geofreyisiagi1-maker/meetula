"use client"

import Link from "next/link"
import { TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { posts, communities } from "@/lib/mock-data"

export function TrendingTopics() {
  // Calculate trending communities based on post engagement
  const trendingTopics = communities
    .map((community) => {
      const communityPosts = posts.filter((p) => p.communityId === community.id)
      const totalEngagement = communityPosts.reduce(
        (sum, p) => sum + (p.upvotes - p.downvotes) + p.commentCount,
        0,
      )
      return {
        ...community,
        engagement: totalEngagement,
        postCount: communityPosts.length,
      }
    })
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 5)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-5 w-5 text-primary" />
          Trending in Uganda
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {trendingTopics.map((topic, index) => (
          <Link
            key={topic.slug}
            href={`/c/${topic.slug}`}
            className="block group"
          >
            <div className="flex items-start gap-3">
              <span className="text-sm font-medium text-muted-foreground w-4">
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm group-hover:text-primary transition-colors truncate">
                  {topic.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {topic.postCount} posts
                </p>
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
