import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UsernameSettings } from "@/components/profile/username-settings";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata = {
  title: "Settings | Meetula",
  description: "Manage your Meetula profile and account settings.",
};

export default function SettingsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full min-w-0 max-w-2xl space-y-6 px-3 py-5 sm:px-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Settings
              </h1>
              <p className="mt-1 text-muted-foreground">
                Manage your public profile and your account.
              </p>
            </div>

            <Card
              aria-labelledby="profile-settings-heading"
              className="rounded-2xl border-border shadow-none"
            >
              <CardHeader className="pb-4">
                <CardTitle id="profile-settings-heading" className="text-lg">
                  Profile
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  The details shown on your public profile, and who can see your
                  activity.
                </p>
              </CardHeader>
              <CardContent>
                <ProfileEditor />
              </CardContent>
            </Card>

            {/* <Card
              aria-labelledby="account-settings-heading"
              className="rounded-2xl border-border shadow-none"
            >
              <CardHeader className="pb-4">
                <CardTitle id="account-settings-heading" className="text-lg">
                  Account
                </CardTitle>
              </CardHeader>
              <CardContent>
                <UsernameSettings />
              </CardContent>
            </Card> */}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}