"use client"

import { useState, useEffect } from "react"
import { ArrowUp, ArrowDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface VoteButtonsProps {
  postId: string
  initialVotes: number
  variant?: "vertical" | "horizontal"
  size?: "sm" | "md"
}

export function VoteButtons({
  postId,
  initialVotes,
  variant = "vertical",
  size = "md",
}: VoteButtonsProps) {
  const [votes, setVotes] = useState(initialVotes)
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)

  // Load vote state from localStorage
  useEffect(() => {
    const savedVote = localStorage.getItem(`vote-${postId}`)
    if (savedVote) {
      setUserVote(savedVote as "up" | "down")
    }
  }, [postId])

  const handleVote = (voteType: "up" | "down") => {
    if (voteType === "down" || userVote === "up") return

    localStorage.setItem(`vote-${postId}`, "up")
    setUserVote("up")
    setVotes((currentVotes) => currentVotes + 1)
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
          userVote === "up"
            ? "bg-primary/10 text-primary hover:bg-primary/20"
            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
        )}
        onClick={() => handleVote("up")}
      >
        <ArrowUp className={cn(iconSize, userVote === "up" && "fill-current")} />
      </Button>

      <span
        className={cn(
          "font-semibold tabular-nums",
          size === "sm" ? "text-sm min-w-[2rem]" : "text-base min-w-[2.5rem]",
          "text-center",
          userVote === "up" && "text-primary",
          userVote === "down" && "text-accent"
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
          userVote === "down"
            ? "bg-accent/10 text-accent hover:bg-accent/20"
            : "text-muted-foreground hover:text-accent hover:bg-accent/10"
        )}
        onClick={() => handleVote("down")}
      >
        <ArrowDown className={cn(iconSize, userVote === "down" && "fill-current")} />
      </Button>
    </div>
  )
}
