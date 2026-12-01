"use client"

import { useEffect, useState } from "react"
import { HelpCircle } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { PostCard } from "@/components/posts/post-card"
import { LogoLoader } from "@/components/ui/logo-loader"
import { getPosts } from "@/lib/api"
import type { Post } from "@/lib/types"

export function AnswersFeed() {
  const { user, loading: authLoading } = useAuth()
  const [questions, setQuestions] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (authLoading) return

    let active = true
    setLoading(true)
    setError("")

    getPosts(undefined, "-created_at")
      .then((posts) => {
        if (!active) return
        const questionPosts = posts
          .filter((post) => post.type === "question")
          .sort(
            (a, b) =>
              Number(Boolean(a.isAnswered)) - Number(Boolean(b.isAnswered)) ||
              b.createdAt.getTime() - a.createdAt.getTime(),
          )
        setQuestions(questionPosts)
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load questions.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [authLoading, user?.id])

  if (authLoading || loading) {
    return <LogoLoader message="Loading questions..." />
  }

  if (error) {
    return (
      <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
        {error}
      </p>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-5 py-12 text-center">
        <HelpCircle className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h2 className="mt-3 font-semibold">No questions yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          There are no questions in the communities you can access right now.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {questions.map((post) => <PostCard key={post.id} post={post} />)}
    </div>
  )
}
