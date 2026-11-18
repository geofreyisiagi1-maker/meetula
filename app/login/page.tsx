import type { Metadata } from "next"
import { AccountForm } from "@/components/auth/account-form"

export const metadata: Metadata = {
  title: "Log in | Meetula",
  description: "Log in to your Meetula account.",
}

export default function LoginPage() {
  return <AccountForm mode="login" />
}
