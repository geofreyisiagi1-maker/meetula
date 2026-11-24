"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Search, Users, Plus } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { formatNumber } from "@/lib/mock-data"
import { getCommunities } from "@/lib/api"
import type { Community } from "@/lib/types"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"
import { CountryCombobox } from "@/components/community/country-combobox"
import { LogoLoader } from "@/components/ui/logo-loader"

const categories: (Category | "All")[] = ["All", "Technology", "Sports", "News", "Culture", "Business", "Entertainment", "Lifestyle", "Education"]

function CommunitiesContent() {
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get("search") ?? "")
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All")
  const [selectedCountry, setSelectedCountry] = useState("")
  const [communities, setCommunities] = useState<Community[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getCommunities()
      .then((items) => { if (active) setCommunities(items) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load communities.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const filteredCommunities = communities.filter((community) => {
    const query = search.toLowerCase()
    return (community.name.toLowerCase().includes(query) || community.slug.includes(query) || community.description.toLowerCase().includes(query)) && (selectedCategory === "All" || community.category === selectedCategory) && (!selectedCountry || community.country?.toLowerCase() === selectedCountry.toLowerCase())
  }).sort((a, b) => b.memberCount - a.memberCount)

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex gap-6">
          <Sidebar />
          <div className="min-w-0 flex-1 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div><h1 className="text-2xl font-bold text-foreground">Communities</h1><p className="mt-1 text-muted-foreground">Discover and join spaces that match your interests.</p></div>
              <Button asChild className="gap-2"><Link href="/communities/create"><Plus className="h-4 w-4" />Create community</Link></Button>
            </div>
            <div className="space-y-4">
              <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="search" placeholder="Search communities..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" /></div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">{categories.map((category) => <Button key={category} variant={selectedCategory === category ? "default" : "outline"} size="sm" onClick={() => setSelectedCategory(category)} className={cn("shrink-0", selectedCategory === category && "bg-primary text-primary-foreground")}>{category}</Button>)}</div><div className="w-full shrink-0 sm:w-56"><CountryCombobox id="community-country-filter" value={selectedCountry} onChange={setSelectedCountry} allLabel="All countries" placeholder="Filter by country" /></div></div>
            </div>
            {!loading && <p className="text-sm text-muted-foreground">Showing {filteredCommunities.length} {filteredCommunities.length === 1 ? "community" : "communities"}</p>}
            {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
            {loading && <LogoLoader message="Loading communities..." />}
            {!loading && filteredCommunities.length > 0 ? <div className="grid gap-4 sm:grid-cols-2">{filteredCommunities.map((community) => <Link key={community.id} href={`/c/${community.slug}`} className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/50"><div className="flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted text-2xl">{community.icon}</div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h3 className="font-semibold text-foreground group-hover:text-primary">{community.name}</h3><Badge variant="secondary" className="shrink-0 text-xs">{community.category}</Badge></div><p className="mt-1 text-xs text-muted-foreground">c/{community.slug}{community.country ? ` · ${community.country}` : ""}</p><p className="mt-2 line-clamp-2 break-words whitespace-pre-wrap text-sm text-muted-foreground">{community.description}</p><div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5" />{formatNumber(community.memberCount)} members</div></div></div></Link>)}</div> : !loading && <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">No communities found.</div>}
          </div>
        </div>
      </main>
      <MobileNav />
    </div>
  )
}

export default function CommunitiesPage() {
  return <Suspense fallback={<LogoLoader fullScreen message="Loading communities..." />}><CommunitiesContent /></Suspense>
}
