import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { PostCard } from "@/components/posts/post-card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { communities, posts, users } from "@/lib/mock-data"

interface SearchPageProps { searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ searchParams }: SearchPageProps) {
  const { q } = await searchParams
  return { title: q ? `Search: ${q} | Meetula` : "Search | Meetula", description: "Search Meetula posts and communities." }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams
  const query = q.trim().toLowerCase()
  const matchingPosts = query ? posts.filter((post) => `${post.title} ${post.content}`.toLowerCase().includes(query)) : []
  const matchingCommunities = query ? communities.filter((community) => `${community.name} ${community.description}`.toLowerCase().includes(query)) : []
  const matchingUsers = query ? users.filter((user) => `${user.displayName} ${user.username} ${user.bio}`.toLowerCase().includes(query)) : []

  return <div className="min-h-screen bg-background pb-16 lg:pb-0"><Header /><main className="mx-auto flex max-w-7xl gap-6 px-4 py-6"><Sidebar /><div className="min-w-0 flex-1 space-y-6"><div><h1 className="text-2xl font-bold">Search Meetula</h1><p className="mt-1 text-muted-foreground">Find posts and communities matching your search.</p></div><form action="/search" className="max-w-2xl"><Input name="q" defaultValue={q} placeholder="Search posts and communities..." aria-label="Search posts and communities" /></form>{!query ? <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">Enter a search term to find conversations and communities.</div> : <><section className="space-y-3"><div className="flex items-center gap-2"><h2 className="text-lg font-semibold">Posts</h2><Badge variant="secondary">{matchingPosts.length}</Badge></div>{matchingPosts.length ? <div className="space-y-4">{matchingPosts.map((post) => <PostCard key={post.id} post={post} />)}</div> : <p className="text-sm text-muted-foreground">No matching posts.</p>}</section><section className="space-y-3"><div className="flex items-center gap-2"><h2 className="text-lg font-semibold">Communities</h2><Badge variant="secondary">{matchingCommunities.length}</Badge></div>{matchingCommunities.length ? <div className="grid gap-3 sm:grid-cols-2">{matchingCommunities.map((community) => <Link key={community.id} href={`/c/${community.slug}`} className="rounded-lg border border-border bg-card p-4 hover:border-primary"><h3 className="font-semibold">{community.name}</h3>  <p className="mt-1 line-clamp-2 break-words whitespace-pre-wrap text-sm text-muted-foreground">{community.description}</p></Link>)}</div> : <p className="text-sm text-muted-foreground">No matching communities.</p>}</section><section className="space-y-3"><div className="flex items-center gap-2"><h2 className="text-lg font-semibold">Users</h2><Badge variant="secondary">{matchingUsers.length}</Badge></div>{matchingUsers.length ? <div className="grid gap-3 sm:grid-cols-2">{matchingUsers.map((user) => <Link key={user.id} href={`/profile/${user.username}`} className="rounded-lg border border-border bg-card p-4 hover:border-primary"><h3 className="font-semibold">{user.displayName}</h3><p className="text-sm text-muted-foreground">@{user.username}</p>  <p className="mt-1 line-clamp-2 break-words whitespace-pre-wrap text-sm text-muted-foreground">{user.bio}</p></Link>)}</div> : <p className="text-sm text-muted-foreground">No matching users.</p>}</section></>}</div></main><MobileNav /></div>
}
