"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, HelpCircle, UsersRound } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { googleLoginUrl } from "@/lib/auth"
import { getCommunities, getPosts, joinCommunity } from "@/lib/api"
import type { Community, Post } from "@/lib/types"

export function GuestDiscovery() {
  const { user } = useAuth()
  const [communities, setCommunities] = useState<Community[]>([])
  const [questions, setQuestions] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [joining, setJoining] = useState<string | null>(null)
  const [joined, setJoined] = useState<Set<string>>(new Set())
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getCommunities(), getPosts()])
      .then(([communityItems, postItems]) => {
        if (!active) return
        setCommunities(communityItems.slice().sort((a, b) => b.memberCount - a.memberCount).slice(0, 4))
        setQuestions(
          postItems
            .filter((post) => post.type === "question" && !post.isAnswered)
            .slice(0, 4),
        )
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load suggestions.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleJoin(community: Community) {
    setJoining(community.id)
    setError("")
    try {
      await joinCommunity(community.slug)
      setJoined((current) => new Set(current).add(community.id))
    } catch (joinError: unknown) {
      setError(joinError instanceof Error ? joinError.message : "Could not join this community.")
    } finally {
      setJoining(null)
    }
  }

  function continueWithGoogle() {
    setGoogleLoading(true)
    window.location.assign(googleLoginUrl())
  }

  return (
    <div className="space-y-4">
      {/* {!user && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Join Meetula</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full" variant="outline" onClick={continueWithGoogle} disabled={googleLoading}>
              <span className="mr-2 font-bold" aria-hidden="true">G</span>
              {googleLoading ? "Connecting to Google..." : "Sign in with Google"}
            </Button>
            <Button asChild className="w-full">
              <Link href="/signup">Sign up with email</Link>
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already a member? <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
            </p>
          </CardContent>
        </Card>
      )} */}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <UsersRound className="h-5 w-5 text-primary" />
            Communities to join
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && <p className="text-sm text-muted-foreground">Loading communities...</p>}
          {!loading && communities.length === 0 && <p className="text-sm text-muted-foreground">No public communities to show yet.</p>}
          {communities.map((community) => {
            const isMember = Boolean(user && community.members?.some((member) => member.id === String(user.id)))
              || joined.has(community.id)
            return (
              <div key={community.id} className="flex items-center justify-between gap-3">
                <Link href={`/c/${community.slug}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium hover:text-primary">{community.name}</p>
                  <p className="text-xs text-muted-foreground">{community.memberCount.toLocaleString()} members</p>
                </Link>
                {user ? (
                  <Button size="sm" variant="outline" disabled={isMember || joining === community.id} onClick={() => handleJoin(community)}>
                    {isMember ? "Joined" : joining === community.id ? "Joining..." : "Join"}
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/login">Join</Link>
                  </Button>
                )}
              </div>
            )
          })}
          <Button variant="ghost" size="sm" asChild className="w-full">
            <Link href="/communities">Browse all communities <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </CardContent>
      </Card>

      {/* <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-5 w-5 text-primary" />
            Questions to answer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && <p className="text-sm text-muted-foreground">Loading questions...</p>}
          {!loading && questions.length === 0 && <p className="text-sm text-muted-foreground">No unanswered questions right now.</p>}
          {questions.map((question) => (
            <div key={question.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
              <Link href={`/post/${question.slug ?? question.id}`} className="line-clamp-2 text-sm font-medium hover:text-primary">
                {question.title}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
                {question.community ? `c/${question.community.slug}` : "Community question"}
              </p>
              <Link
                href={user ? `/post/${question.slug ?? question.id}` : "/login"}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                {user ? "Answer question" : "Log in to answer"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          <Button variant="ghost" size="sm" asChild className="w-full">
            <Link href="/answers">See all questions <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </CardContent>
      </Card> */}
    </div>
  )
}
