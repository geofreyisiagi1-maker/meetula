import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UsernameSettings } from "@/components/profile/username-settings"
import { ProfileEditor } from "@/components/profile/profile-editor"

export const metadata = { title: "Settings | Meetula", description: "Manage your Meetula profile and account settings." }

export default function SettingsPage() {
  return <div className="min-h-screen bg-background pb-16 lg:pb-0"><Header /><main className="mx-auto flex max-w-7xl gap-6 px-4 py-6"><Sidebar /><div className="min-w-0 flex-1 space-y-6"><Card className="max-w-2xl"><CardHeader><CardTitle>Profile settings</CardTitle></CardHeader><CardContent className="space-y-5"><p className="text-sm text-muted-foreground">Manage the details shown on your public profile and who can see your activity.</p><ProfileEditor /></CardContent></Card><Card className="max-w-2xl"><CardHeader><CardTitle>Account settings</CardTitle></CardHeader><CardContent><UsernameSettings /></CardContent></Card></div></main><MobileNav /></div>
}
