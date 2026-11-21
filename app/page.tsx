"use client";

// Meetula - Uganda's Community Platform
import Link from "next/link";
import { Plus } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { GuestDiscovery } from "@/components/auth/guest-discovery";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PostFeed } from "@/components/posts/post-feed";
import { TrendingTopics } from "@/components/trending/trending-topics";
import { Button } from "@/components/ui/button";
import { communities } from "@/lib/mock-data";
import { useState } from "react";
import { googleLoginUrl } from "@/lib/auth";

export default function HomePage() {
  const [googleLoading, setGoogleLoading] = useState(false)
  const { user } = useAuth();
  const featuredCommunities = communities.slice(0, 6);

   function continueWithGoogle() {
      setGoogleLoading(true)
      window.location.assign(googleLoginUrl())
    }

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:flex-wrap xl:flex-nowrap">
          {/* Sidebar - Desktop */}
          {user ? (
            <Sidebar />
          ) : (
            <aside className="hidden h-fit w-64 shrink-0 rounded-lg border border-border bg-card p-4 lg:block">
              <h2 className="font-semibold text-foreground">
                Join the conversation
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Sign in to join communities, ask questions, and share your
                perspective.
              </p>
              <div className="mt-4 grid gap-2">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={continueWithGoogle}
                  disabled={googleLoading}
                >
                  <span className="mr-2 font-bold" aria-hidden="true">
                    G
                  </span>
                  {googleLoading
                    ? "Connecting to Google..."
                    : "Sign in with Google"}
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/signin">Sign in with email</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Create an account</Link>
                </Button>
                {/* <Button asChild variant="outline">
                  <Link href="/login">Sign in</Link>
                </Button> */}
              </div>
            </aside>
          )}

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Welcome Banner - Mobile & Desktop */}
            <div className="mb-4 flex flex-col gap-3 rounded-lg border border-border bg-card px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-base font-semibold text-foreground sm:text-lg">
                  Welcome to Meetula
                </h1>
                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                  Discuss, share, and connect with fellow Ugandans.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button asChild size="sm">
                  <Link href={user ? "/create" : "/signup"}>
                    <Plus className="mr-1 h-4 w-4" />
                    {user ? "Create Post" : "Sign up"}
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/communities">Communities</Link>
                </Button>
              </div>
            </div>

            {/* Quick Community Access - Mobile */}
            <div className="mb-4 lg:hidden">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                {featuredCommunities.map((community) => (
                  <Link
                    key={community.id}
                    href={`/c/${community.slug}`}
                    className="flex items-center gap-2 shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-primary/50 transition-colors"
                  >
                    <span>{community.icon}</span>
                    <span className="text-foreground">{community.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Post Feed */}
            {/* <PostFeed /> */}
          </div>

          {/* Right Sidebar - Desktop */}
          <div className="w-full shrink-0 xl:w-72">
            <div className="space-y-4 xl:sticky xl:top-[72px]">
              {/* <TrendingTopics /> */}

              <GuestDiscovery />
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
