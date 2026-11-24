"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Users, TrendingUp } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Community } from "@/lib/types"
import { joinCommunity, leaveCommunity } from "@/lib/api"

interface CommunityHeaderProps {
  community: Community
  showJoinAction?: boolean
}

export function CommunityHeader({ community, showJoinAction = true }: CommunityHeaderProps) {
  const router = useRouter()
  const { user } = useAuth()
  const [joinState, setJoinState] = useState<"idle" | "joined" | "pending">(
    "idle",
  )
  const [isUpdatingMembership, setIsUpdatingMembership] = useState(false)
  const [memberCount, setMemberCount] = useState(community.memberCount)
  const [joinError, setJoinError] = useState("")

  useEffect(() => {
    const isMember = Boolean(
      user && (
        String(user.id) === community.ownerId
        || community.members?.some((member) => member.id === String(user.id))
      ),
    )
    setJoinState(isMember ? "joined" : "idle")
  }, [community.members, community.ownerId, user])

  useEffect(() => {
    setMemberCount(community.memberCount)
  }, [community.memberCount])

  async function join() {
    if (isUpdatingMembership) return
    setIsUpdatingMembership(true)
    setJoinError("")
    try {
      const result = await joinCommunity(community.slug)
      if (result.status === "pending") {
        setJoinState("pending")
      } else {
        setJoinState("joined")
        setMemberCount((count) => count + 1)
      }
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : "Could not join this community.")
    } finally {
      setIsUpdatingMembership(false)
    }
  }

  async function leave() {
    if (isUpdatingMembership) return
    setIsUpdatingMembership(true)
    setJoinError("")
    try {
      await leaveCommunity(community.slug)
      setJoinState("idle")
      setMemberCount((count) => Math.max(0, count - 1))
      if (community.visibility === "private") router.push("/communities")
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : "Could not leave this community.")
    } finally {
      setIsUpdatingMembership(false)
    }
  }

  const isOwner = user?.id === community.ownerId

  return (
    <Card className="overflow-hidden">
      {/* Banner */}
      <div 
        className="h-24 sm:h-32 bg-gradient-to-r from-primary/80 to-secondary/80"
        style={community.banner ? { backgroundImage: `url(${community.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
      />
      
      <CardContent className="relative pt-0">
        {/* Community Icon */}
        <div className="absolute -top-8 left-4 flex h-16 w-16 items-center justify-center rounded-xl border-4 border-card bg-card text-3xl shadow-lg">
          {community.icon}
        </div>

        <div className="min-w-0 pt-10 pb-2">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold text-foreground sm:text-2xl">{community.name}</h1>
              <p className="text-sm text-muted-foreground">c/{community.slug}</p>
            </div>
            {showJoinAction && isOwner && (
              <p className="text-sm text-muted-foreground">
                You own this community. Transfer ownership before leaving.
              </p>
            )}
            {showJoinAction && !isOwner && joinState === "joined" && (
              <Button onClick={leave} disabled={isUpdatingMembership} variant="outline">
                {isUpdatingMembership ? "Leaving..." : "Leave Community"}
              </Button>
            )}
            {showJoinAction && !isOwner && joinState !== "joined" && (
              <Button onClick={join} disabled={joinState === "pending" || isUpdatingMembership} className="bg-primary text-primary-foreground hover:bg-primary/90">
                {isUpdatingMembership ? "Joining..." : joinState === "pending" ? "Request pending" : "Join Community"}
              </Button>
            )}
          </div>
          {joinError && <p role="alert" className="mt-2 text-sm text-destructive">{joinError}</p>}

          <p className="mt-3 break-words whitespace-pre-wrap text-sm text-muted-foreground">{community.description}</p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">{memberCount.toLocaleString()}</span>
              <span className="text-muted-foreground">members</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">{community.postsToday}</span>
              <span className="text-muted-foreground">posts today</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
