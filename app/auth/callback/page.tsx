"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { exchangeGoogleCode } from "@/lib/auth"
import { LogoLoader } from "@/components/ui/logo-loader"

export default function GoogleAuthCallbackPage() {
  const router = useRouter()
  const { setSession } = useAuth()
  const started = useRef(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (started.current) return
    started.current = true

    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    if (!code || params.has("error")) {
      setError("Google sign-in could not be completed. Please try again.")
      return
    }

    exchangeGoogleCode(code)
      .then(({ token, user }) => {
        setSession(token, user)
        router.replace("/")
      })
      .catch((exchangeError: unknown) => {
        setError(exchangeError instanceof Error ? exchangeError.message : "Google sign-in failed.")
      })
  }, [router, setSession])

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
        {error ? (
          <>
            <h1 className="text-lg font-semibold">Sign-in failed</h1>
            <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>
            <Link href="/login" className="mt-5 inline-block text-sm font-medium underline underline-offset-4">
              Return to log in
            </Link>
          </>
        ) : (
          <LogoLoader message="Finishing Google sign-in..." />
        )}
      </div>
    </main>
  )
}
