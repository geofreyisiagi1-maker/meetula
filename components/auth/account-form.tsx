"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Eye, EyeOff, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/auth/auth-provider"
import { googleLoginUrl, loginWithEmail, signupWithEmail } from "@/lib/auth"

type AccountFormMode = "login" | "signup" | "reset"

const content = {
  login: {
    title: "Welcome back",
    description: "Sign in to keep up with your communities.",
    submit: "Log in",
  },
  signup: {
    title: "Find your people",
    description: "Enter your email and create a password to join Meetula.",
    submit: "Create account",
  },
  reset: {
    title: "Reset your password",
    description: "Enter the email address associated with your account.",
    submit: "Send reset link",
  },
} satisfies Record<AccountFormMode, { title: string; description: string; submit: string }>

export function AccountForm({ mode }: { mode: AccountFormMode }) {
  const router = useRouter()
  const { setSession } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [googleLoading, setGoogleLoading] = useState(false)
  const [signupMessage, setSignupMessage] = useState("")
  const current = content[mode]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === "reset") {
      setSubmitted(true)
      return
    }

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    if (mode === "signup" && password !== formData.get("confirmPassword")) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)
    setError("")
    try {
      if (mode === "signup") {
        const result = await signupWithEmail(email, password)
        setSignupMessage(`${result.detail} Your username is @${result.username}. You can change it later in Settings.`)
        setSubmitted(true)
      } else {
        const result = await loginWithEmail(email, password)
        setSession(result.token, result.user)
        router.replace("/")
      }
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : "Could not authenticate.")
    } finally {
      setLoading(false)
    }
  }

  function continueWithGoogle() {
    setGoogleLoading(true)
    window.location.assign(googleLoginUrl())
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-muted/30 px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <UsersRound className="h-5 w-5" aria-hidden="true" />
          </span>
          Meetula
        </Link>

        <Card className="border-border/80 shadow-sm">
          <CardHeader className="space-y-2 pb-5">
            <CardTitle className="text-2xl tracking-tight">{current.title}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">{current.description}</CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div role="status" className="rounded-lg border border-border bg-muted/50 p-4 text-sm leading-relaxed">
                {mode === "signup" ? signupMessage : "Password recovery email is not connected yet."}
              </div>
            ) : (
              <div className="space-y-4">
                {mode !== "reset" && (
                  <>
                    <Button type="button" variant="outline" className="h-11 w-full" onClick={continueWithGoogle} disabled={googleLoading}>
                      <span className="mr-2 font-bold text-base" aria-hidden="true">G</span>
                      {googleLoading ? "Connecting to Google..." : "Continue with Google"}
                    </Button>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="h-px flex-1 bg-border" />
                      or continue with email
                      <span className="h-px flex-1 bg-border" />
                    </div>
                  </>
                )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">Email address</label>
                  <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11" />
                </div>
                {mode !== "reset" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="password" className="text-sm font-medium">Password</label>
                      {mode === "login" && <Link href="/reset-password" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Forgot password?</Link>}
                    </div>
                    <div className="relative">
                      <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="At least 8 characters" minLength={mode === "signup" ? 8 : undefined} required className="h-11 pr-11" />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                )}
                {mode === "signup" && (
                  <div className="space-y-2">
                    <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm password</label>
                    <Input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required className="h-11" />
                  </div>
                )}
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="h-11 w-full gap-2" disabled={loading}>
                  {loading ? "Please wait..." : current.submit}
                  {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </form>
              </div>
            )}

            <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
              {mode === "login" && <>New to Meetula? <Link href="/signup" className="font-semibold text-foreground underline-offset-4 hover:underline">Create an account</Link></>}
              {mode === "signup" && <>Already have an account? <Link href="/login" className="font-semibold text-foreground underline-offset-4 hover:underline">Log in</Link></>}
              {mode === "reset" && <Link href="/login" className="inline-flex items-center gap-2 font-semibold text-foreground underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to log in</Link>}
            </div>
          </CardContent>
        </Card>
        {mode === "reset" && <p className="mt-4 text-center text-xs text-muted-foreground">Password recovery is not connected yet.</p>}
      </div>
    </main>
  )
}
