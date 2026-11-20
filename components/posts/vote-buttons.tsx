"use client"

import { useState, useEffect } from "react"
import { ArrowUp, ArrowDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { votePost } from "@/lib/api"

interface VoteButtonsProps {
  postId: string
  initialVotes: number
  initialVote?: number
  variant?: "vertical" | "horizontal"
  size?: "sm" | "md"
}

export function VoteButtons({
  postId,
  initialVotes,
  initialVote = 0,
  variant = "vertical",
  size = "md",
}: VoteButtonsProps) {
  const [votes, setVotes] = useState(initialVotes)
  const [userVote, setUserVote] = useState<-1 | 0 | 1>(initialVote as -1 | 0 | 1)
  const [error, setError] = useState("")

  useEffect(() => {
    setVotes(initialVotes)
    setUserVote(initialVote as -1 | 0 | 1)
  }, [initialVote, initialVotes, postId])

  const handleVote = async (voteType: -1 | 1) => {
    const nextVote = userVote === voteType ? 0 : voteType
    setError("")
    try {
      const result = await votePost(postId, nextVote)
      setVotes(result.score)
      setUserVote(result.my_vote as -1 | 0 | 1)
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : "Could not save your vote.")
    }
  }

  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5"
  const buttonSize = size === "sm" ? "h-7 w-7" : "h-8 w-8"

  return (
    <div
      className={cn(
        "flex items-center gap-1",
        variant === "vertical" ? "flex-col" : "flex-row"
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          buttonSize,
          "rounded-full transition-colors",
          userVote === 1
            ? "bg-primary/10 text-primary hover:bg-primary/20"
            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
        )}
        onClick={() => handleVote(1)}
        aria-label="Upvote"
      >
        <ArrowUp className={cn(iconSize, userVote === 1 && "fill-current")} />
      </Button>

      <span
        className={cn(
          "font-semibold tabular-nums",
          size === "sm" ? "text-sm min-w-[2rem]" : "text-base min-w-[2.5rem]",
          "text-center",
          userVote === 1 && "text-primary",
          userVote === -1 && "text-accent"
        )}
      >
        {votes}
      </span>

      <Button
        variant="ghost"
        size="icon"
        className={cn(
          buttonSize,
          "rounded-full transition-colors",
          userVote === -1
            ? "bg-accent/10 text-accent hover:bg-accent/20"
            : "text-muted-foreground hover:text-accent hover:bg-accent/10"
        )}
        onClick={() => handleVote(-1)}
        aria-label="Downvote"
      >
        <ArrowDown className={cn(iconSize, userVote === -1 && "fill-current")} />
      </Button>
      {error && <span role="alert" className="sr-only">{error}</span>}
    </div>
  )
}
