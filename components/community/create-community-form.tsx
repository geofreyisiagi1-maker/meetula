"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Globe2, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { africanCountries, panAfricanScope } from "@/lib/african-countries"

export function CreateCommunityForm() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [country, setCountry] = useState<string>(panAfricanScope)
  const [slug, setSlug] = useState("")
  const [visibility, setVisibility] = useState<"public" | "private">("public")
  const [profileImage, setProfileImage] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [rules, setRules] = useState("")
  const [accepted, setAccepted] = useState(false)

  function handleNameChange(value: string) {
    setName(value)
    if (!slug) setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !slug.trim() || !description.trim() || !country || !accepted) return
    router.push(`/c/${slug}`)
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-20 lg:pb-0">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-4 sm:px-6">
          <Button variant="ghost" size="sm" asChild className="-ml-2 gap-2 text-muted-foreground">
            <Link href="/communities"><ArrowLeft className="size-4" />Back to communities</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 lg:py-12">
        <div className="min-w-0">
          <div className="mb-8">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="size-4" />Make space for good conversations</p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Create your community</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">Bring people together around what matters to you. Set the tone, choose who it&apos;s for, and make it feel like home.</p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-7 rounded-2xl border bg-background p-5 shadow-sm sm:p-8">
            <section className="flex flex-col gap-5" aria-labelledby="identity-heading">
              <div><h2 id="identity-heading" className="text-lg font-semibold">The basics</h2><p className="mt-1 text-sm text-muted-foreground">Start with a name people will recognize.</p></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2"><Label htmlFor="community-name">Community name</Label><Input id="community-name" value={name} onChange={(event) => handleNameChange(event.target.value)} placeholder="e.g. Nairobi Creatives" required /></div>
                <div className="flex flex-col gap-2"><Label htmlFor="community-slug">Community URL</Label><div className="flex h-10 items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring"><span className="pl-3 text-sm text-muted-foreground">c/</span><Input id="community-slug" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder="your-community" className="border-0 shadow-none focus-visible:ring-0" required /></div></div>
              </div>
              <div className="flex flex-col gap-2"><Label htmlFor="community-description">Description</Label><Textarea id="community-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What brings your community together?" className="min-h-28 resize-y" required /><p className="text-xs text-muted-foreground">A short, clear description helps people know they&apos;ve found their place.</p></div>
              <div className="flex flex-col gap-2"><Label htmlFor="community-country">Community scope</Label><select id="community-country" value={country} onChange={(event) => setCountry(event.target.value)} required className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><option value={panAfricanScope}>{panAfricanScope} — open across Africa</option>{africanCountries.map((countryName) => <option key={countryName} value={countryName}>{countryName}</option>)}</select><p className="flex items-start gap-2 text-xs text-muted-foreground"><Globe2 className="mt-0.5 size-3.5 shrink-0" />Pan-African is selected by default. Choose a country if your community is focused on a specific place.</p></div>
            </section>
            <section className="flex flex-col gap-5 border-t pt-6" aria-labelledby="look-heading">
              <div><h2 id="look-heading" className="text-lg font-semibold">Give it a look</h2><p className="mt-1 text-sm text-muted-foreground">You can update these images any time.</p></div>
              <div className="grid gap-5 sm:grid-cols-2"><div className="flex flex-col gap-2"><Label htmlFor="community-profile-image">Profile image URL <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="community-profile-image" type="url" value={profileImage} onChange={(event) => setProfileImage(event.target.value)} placeholder="https://..." /></div><div className="flex flex-col gap-2"><Label htmlFor="community-cover-image">Cover image URL <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="community-cover-image" type="url" value={coverImage} onChange={(event) => setCoverImage(event.target.value)} placeholder="https://..." /></div></div>
            </section>
            <section className="flex flex-col gap-4 border-t pt-6" aria-labelledby="visibility-heading">
              <div><h2 id="visibility-heading" className="text-lg font-semibold">Who can join?</h2><p className="mt-1 text-sm text-muted-foreground">Choose how people become members.</p></div>
              <RadioGroup value={visibility} onValueChange={(value) => setVisibility(value as "public" | "private")} className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40"><RadioGroupItem value="public" className="mt-0.5" /><span><span className="font-medium">Public</span><span className="mt-1 block text-sm text-muted-foreground">Anyone can join and view posts.</span></span></label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/40"><RadioGroupItem value="private" className="mt-0.5" /><span><span className="font-medium">Private</span><span className="mt-1 block text-sm text-muted-foreground">Members need admin approval.</span></span></label>
              </RadioGroup>
            </section>
            <section className="flex flex-col gap-4 border-t pt-6" aria-labelledby="rules-heading">
              <div><h2 id="rules-heading" className="text-lg font-semibold">Set the tone</h2><p className="mt-1 text-sm text-muted-foreground">A few clear guidelines help everyone feel welcome.</p></div>
              <div className="flex flex-col gap-2"><Label htmlFor="community-rules">Community rules <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="community-rules" value={rules} onChange={(event) => setRules(event.target.value)} placeholder="Add your rules, one per line. Meetula rules will always apply." className="min-h-24 resize-y" /></div>
            </section>
            <div className="flex flex-col gap-5 border-t pt-6">
              <label className="flex items-start gap-3 rounded-xl bg-muted/40 p-4 text-sm"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-primary" required /><span>I accept the <Link href="/rules" target="_blank" className="font-medium text-primary underline underline-offset-4">Meetula rules and regulations</Link> and agree to enforce them in this community.</span></label>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="outline" asChild><Link href="/communities">Cancel</Link></Button><Button type="submit" disabled={!accepted || !country}>Create community</Button></div>
            </div>
          </form>
        </div>
        <aside className="flex flex-col gap-4 lg:pt-28">
          <div className="rounded-2xl border bg-background p-5"><div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Globe2 className="size-5" /></div><h2 className="font-semibold">One continent, many perspectives</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Pan-African communities are open to members from across Africa. Pick a country scope when your conversations are rooted in one place.</p></div>
          <div className="rounded-2xl border bg-background p-5"><div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-5" /></div><h2 className="font-semibold">A welcoming space starts here</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Clear expectations make it easier for people to contribute, connect, and feel at home.</p></div>
        </aside>
      </main>
    </div>
  )
}
