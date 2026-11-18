import type { Metadata } from "next"
import { AccountForm } from "@/components/auth/account-form"

export const metadata: Metadata = {
  title: "Reset password | Meetula",
  description: "Start the password reset flow for your Meetula account.",
}

export default function ResetPasswordPage() {
  return <AccountForm mode="reset" />
}
