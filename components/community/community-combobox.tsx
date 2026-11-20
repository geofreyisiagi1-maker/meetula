"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { communities } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { useEffect, useMemo, useState } from "react"
import { getCommunities } from "@/lib/api"
import type { Community } from "@/lib/types"

interface CommunityComboboxProps {
  value: string
  onChange: (value: string) => void
}

export function CommunityCombobox({ value, onChange }: CommunityComboboxProps) {
  const [open, setOpen] = useState(false)
  const [communities, setCommunities] = useState<Community[]>([])
  const [error, setError] = useState("")
  const selected = communities.find((community) => community.slug === value)
  const orderedCommunities = useMemo(() => [...communities].sort((a, b) => a.name.localeCompare(b.name)), [communities])

  useEffect(() => {
    let active = true
    getCommunities()
      .then((items) => { if (active) setCommunities(items) })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Could not load communities.") })
    return () => { active = false }
  }, [])

  function chooseCommunity(slug: string) {
    onChange(slug)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          {selected ? (
            <span className="flex min-w-0 items-center gap-2">
              <span>{selected.icon}</span>
              <span className="truncate">c/{selected.slug}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">Search and choose a community</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search communities..." />
          <CommandList>
            <CommandEmpty>{error || "No community found."}</CommandEmpty>
            <CommandGroup heading="Communities">
              {orderedCommunities.map((community) => (
                <CommandItem
                  key={community.id}
                  value={`${community.name} ${community.slug} ${community.description}`}
                  onSelect={() => chooseCommunity(community.slug)}
                  className="items-start gap-3 py-3"
                >
                  <span className="mt-0.5 text-lg">{community.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">c/{community.slug}</span>
                    <span className="block truncate text-xs text-muted-foreground">{community.description}</span>
                  </span>
                  <Check className={cn("mt-1 h-4 w-4", selected?.slug === community.slug ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
