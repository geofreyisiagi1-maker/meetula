"use client"

import { Check, ChevronsUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { africanCountries } from "@/lib/african-countries"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface CountryComboboxProps {
  value: string
  onChange: (value: string) => void
  id?: string
  allLabel?: string
  placeholder?: string
}

export function CountryCombobox({ value, onChange, id, allLabel, placeholder = "Select a country" }: CountryComboboxProps) {
  const [open, setOpen] = useState(false)

  function chooseCountry(country: string) {
    onChange(country)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || allLabel || placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search countries..." />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup>
              {allLabel && (
                <CommandItem value={allLabel} onSelect={() => chooseCountry("")}>
                  <Check className={cn("h-4 w-4", value ? "opacity-0" : "opacity-100")} />
                  {allLabel}
                </CommandItem>
              )}
              {africanCountries.map((country) => (
                <CommandItem key={country} value={country} onSelect={() => chooseCountry(country)}>
                  <Check className={cn("h-4 w-4", value === country ? "opacity-100" : "opacity-0")} />
                  {country}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
