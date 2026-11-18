import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export const metadata = { title: "Settings | Meetula", description: "Manage your Meetula profile and account settings." }

export default function SettingsPage() {
  return <div className="min-h-screen bg-background pb-16 lg:pb-0"><Header /><main className="mx-auto flex max-w-7xl gap-6 px-4 py-6"><Sidebar /><div className="min-w-0 flex-1"><Card className="max-w-2xl"><CardHeader><CardTitle>Settings</CardTitle></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Manage your public profile and account preferences.</p><Button asChild><Link href="/profile/alex">Edit profile</Link></Button></CardContent></Card></div></main><MobileNav /></div>
}
