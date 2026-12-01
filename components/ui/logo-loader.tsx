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
      aria-busy="true"
      className={cn(
        "flex flex-col items-center justify-center gap-4 text-sm text-muted-foreground",
        fullScreen ? "min-h-screen bg-background" : "py-12",
        className,
      )}
    >
      <span className="relative flex size-16 items-center justify-center">
        {/* Soft halo behind the logo */}
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-primary/10 motion-safe:animate-pulse"
        />
        {/* Spinning ring (stays still for people who prefer reduced motion) */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-primary/15 border-t-primary motion-safe:animate-spin"
        />
        <Image
          src="/logo.png"
          alt=""
          width={40}
          height={40}
          priority={fullScreen}
          className="relative size-9 object-contain"
        />
      </span>
      <span className="font-medium">{message}</span>
    </div>
  )
}