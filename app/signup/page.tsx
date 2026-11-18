import type { Metadata } from "next"
import { AccountForm } from "@/components/auth/account-form"

export const metadata: Metadata = {
  title: "Sign up | Meetula",
  description: "Create your Meetula account.",
}

export default function SignupPage() {
  return <AccountForm mode="signup" />
}
