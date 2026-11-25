"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MapPin, Plus, Search, SearchX, Users } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/mock-data";
import { getCommunities } from "@/lib/api";
import type { Community } from "@/lib/types";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CountryCombobox } from "@/components/community/country-combobox";
import { LogoLoader } from "@/components/ui/logo-loader";

const categories: (Category | "All")[] = [
  "All",
  "Technology",
  "Sports",
  "News",
  "Culture",
  "Business",
  "Entertainment",
  "Lifestyle",
  "Education",
];

function CommunitiesContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">(
    "All",
  );
  const [selectedCountry, setSelectedCountry] = useState("");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCommunities()
      .then((items) => {
        if (active) setCommunities(items);
      })
      .catch((loadError: unknown) => {
        if (active)
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load communities.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCommunities = useMemo(() => {
    const query = search.trim().toLowerCase();
    return communities
      .filter(
        (community) =>
          (community.name.toLowerCase().includes(query) ||
            community.slug.includes(query) ||
            community.description.toLowerCase().includes(query)) &&
          (selectedCategory === "All" ||
            community.category === selectedCategory) &&
          (!selectedCountry ||
            community.country?.toLowerCase() === selectedCountry.toLowerCase()),
      )
      .sort((a, b) => b.memberCount - a.memberCount);
  }, [communities, search, selectedCategory, selectedCountry]);

  const hasFilters = Boolean(
    search.trim() || selectedCategory !== "All" || selectedCountry,
  );

  function clearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setSelectedCountry("");
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-24 lg:pb-8">
          <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 px-3 py-5 sm:px-6">
            {/* Page heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Communities
                </h1>
                <p className="mt-1 text-muted-foreground">
                  Discover and join spaces that match your interests.
                </p>
              </div>
              <Button asChild className="shrink-0 gap-2 rounded-full">
                <Link href="/communities/create">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create community
                </Link>
              </Button>
            </div>

            {/* Search and filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  placeholder="Search communities…"
                  aria-label="Search communities"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-11 rounded-xl pl-9"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  role="group"
                  aria-label="Filter by category"
                  className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 scrollbar-none sm:mx-0 sm:px-0"
                >
                  {categories.map((category) => {
                    const selected = selectedCategory === category;
                    return (
                      <Button
                        key={category}
                        type="button"
                        variant={selected ? "default" : "outline"}
                        size="sm"
                        aria-pressed={selected}
                        onClick={() => setSelectedCategory(category)}
                        className={cn(
                          "shrink-0 rounded-full",
                          selected && "bg-primary text-primary-foreground",
                        )}
                      >
                        {category}
                      </Button>
                    );
                  })}
                </div>

                <div className="w-full shrink-0 sm:w-56">
                  <CountryCombobox
                    id="community-country-filter"
                    value={selectedCountry}
                    onChange={setSelectedCountry}
                    allLabel="All countries"
                    placeholder="Filter by country"
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            {!loading && !error && (
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {filteredCommunities.length}{" "}
                {filteredCommunities.length === 1 ? "community" : "communities"}
                {filteredCommunities.length > 1 && ", most members first"}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            {loading && <LogoLoader message="Loading communities..." />}

            {/* Results */}
            {!loading && filteredCommunities.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2">
                {filteredCommunities.map((community) => (
                  <li key={community.id} className="min-w-0">
                    <Link
                      href={`/c/${community.slug}`}
                      className="group flex h-full gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl"
                        aria-hidden="true"
                      >
                        {community.icon}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <h2 className="truncate font-semibold text-foreground group-hover:underline">
                          {community.name}
                        </h2>
                        <p className="truncate text-xs text-muted-foreground">
                          c/{community.slug}
                        </p>
                        <p className="mt-2 line-clamp-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                          {community.description}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Users
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {formatNumber(community.memberCount)} members
                          </span>
                          {community.country && (
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <MapPin
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {community.country}
                              </span>
                            </span>
                          )}
                          <Badge
                            variant="secondary"
                            className="ml-auto shrink-0 text-xs"
                          >
                            {community.category}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {/* Empty state */}
            {!loading && !error && filteredCommunities.length === 0 && (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                <SearchX
                  className="h-8 w-8 text-muted-foreground/60"
                  aria-hidden="true"
                />
                <p className="font-medium text-foreground">
                  No communities found
                </p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  {hasFilters
                    ? "Try a different search or remove a filter."
                    : "There are no communities yet. Start the first one."}
                </p>
                {hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2 rounded-full"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button asChild size="sm" className="mt-2 rounded-full">
                    <Link href="/communities/create">Create community</Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

export default function CommunitiesPage() {
  return (
    <Suspense
      fallback={<LogoLoader fullScreen message="Loading communities..." />}
    >
      <CommunitiesContent />
    </Suspense>
  );
}