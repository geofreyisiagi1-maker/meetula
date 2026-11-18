"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Eye, EyeOff, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { users } from "@/lib/mock-data"

type AccountFormMode = "login" | "signup" | "reset"

const allocatedUsernames = new Set(users.map((user) => user.username.toLowerCase()))

function createUniqueUsername() {
  let username = ""

  do {
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("")
    username = `member_${suffix}`
  } while (allocatedUsernames.has(username))

  allocatedUsernames.add(username)
  return username
}

const content = {
  login: {
    title: "Welcome back",
    description: "Sign in to keep up with your communities.",
    submit: "Log in",
  },
  signup: {
    title: "Find your people",
    description: "Enter your email and get a unique Meetula username.",
    submit: "Create account",
  },
  reset: {
    title: "Reset your password",
    description: "Enter the email address associated with your account.",
    submit: "Send reset link",
  },
} satisfies Record<AccountFormMode, { title: string; description: string; submit: string }>

export function AccountForm({ mode }: { mode: AccountFormMode }) {
  const [submitted, setSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [generatedUsername, setGeneratedUsername] = useState<string | null>(null)
  const current = content[mode]

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mode === "signup") setGeneratedUsername(createUniqueUsername())
    setSubmitted(true)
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
                {mode === "reset"
                  ? "This is a demo flow. Password recovery email is not connected yet."
                  : mode === "signup"
                    ? <>Your demo username is <strong>@{generatedUsername}</strong>. It is unique among the sample accounts and sign-ups in this session. No account is saved yet.</>
                    : "This is a demo form. Account sign-in is not connected yet."}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">Email address</label>
                  <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11" />
                </div>
                {mode === "login" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="password" className="text-sm font-medium">Password</label>
                      {mode === "login" && <Link href="/reset-password" className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Forgot password?</Link>}
                    </div>
                    <div className="relative">
                      <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="At least 8 characters" required minLength={mode === "signup" ? 8 : undefined} className="h-11 pr-11" />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                )}
                <Button type="submit" className="h-11 w-full gap-2">
                  {current.submit}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            )}

            <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
              {mode === "login" && <>New to Meetula? <Link href="/signup" className="font-semibold text-foreground underline-offset-4 hover:underline">Create an account</Link></>}
              {mode === "signup" && <>Already have an account? <Link href="/login" className="font-semibold text-foreground underline-offset-4 hover:underline">Log in</Link></>}
              {mode === "reset" && <Link href="/login" className="inline-flex items-center gap-2 font-semibold text-foreground underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to log in</Link>}
            </div>
          </CardContent>
        </Card>
        <p className="mt-4 text-center text-xs text-muted-foreground">Demo access only · Authentication is not connected</p>
      </div>
    </main>
  )
}
