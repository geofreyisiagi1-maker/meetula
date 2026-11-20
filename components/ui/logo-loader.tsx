import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoLoaderProps {
  message?: string
  fullScreen?: boolean
  className?: string
}

export function LogoLoader({
  message = "Loading...",
  fullScreen = false,
  className,
}: LogoLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground",
        fullScreen ? "min-h-screen bg-background" : "py-8",
        className,
      )}
    >
      <span className="relative flex size-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <Image
          src="/logo.png"
          alt=""
          width={40}
          height={40}
          className="size-9 animate-pulse object-contain"
        />
      </span>
      <span>{message}</span>
    </div>
  )
}
