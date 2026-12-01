import Link from "next/link"
import { Compass, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WelcomeBannerProps {
  signedIn: boolean
}

export function WelcomeBanner({ signedIn }: WelcomeBannerProps) {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="relative mb-5 overflow-hidden rounded-2xl border border-border bg-gradient-to-r from-primary/10 via-card to-secondary/10 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1
            id="welcome-heading"
            className="text-lg font-bold leading-tight tracking-tight text-foreground sm:text-xl"
          >
            Welcome to Meetula
          </h1>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">
            Discuss, share, and connect with fellow Africans.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild size="sm" className="rounded-full">
            <Link href={signedIn ? "/create" : "/signup"}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {signedIn ? "Create post" : "Sign up"}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="rounded-full bg-card/60">
            <Link href="/communities">
              <Compass className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Communities
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}