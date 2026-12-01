"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Globe2, ImagePlus, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { createCommunity } from "@/lib/api"
import { CountryCombobox } from "@/components/community/country-combobox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Category } from "@/lib/types"

const categories: Category[] = [
  "Technology",
  "Sports",
  "News",
  "Culture",
  "Business",
  "Entertainment",
  "Lifestyle",
  "Education",
  "Health & Wellness",
  "Social",
  "Hobbies & Interests",
  "Professional",
  "Other",
]

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

function Required() {
  return (
    <span className="text-destructive" aria-hidden="true">
      *
    </span>
  )
}

interface ImagePickerProps {
  id: string
  label: string
  hint: string
  file?: File
  onChange: (file?: File) => void
  previewClassName: string
}

function ImagePicker({ id, label, hint, file, onChange, previewClassName }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState("")

  useEffect(() => {
    if (!file) {
      setPreview("")
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>
        {label} <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0])}
      />
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed bg-muted/50",
            previewClassName,
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={`${label} preview`} className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="size-5 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => inputRef.current?.click()}
            >
              {file ? "Change" : "Choose image"}
            </Button>
            {file && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full text-muted-foreground"
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = ""
                  onChange(undefined)
                }}
              >
                Remove
              </Button>
            )}
          </div>
          <p className="max-w-full truncate text-xs text-muted-foreground">{file ? file.name : hint}</p>
        </div>
      </div>
    </div>
  )
}

export function CreateCommunityForm() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [country, setCountry] = useState("")
  const [category, setCategory] = useState<Category | "">("")
  const [categoryError, setCategoryError] = useState("")
  const [profileImage, setProfileImage] = useState<File>()
  const [coverImage, setCoverImage] = useState<File>()
  const [rules, setRules] = useState("")
  const [slug, setSlug] = useState("")
  const [slugEdited, setSlugEdited] = useState(false)
  const [visibility, setVisibility] = useState<"public" | "private">("public")
  const [joinPolicy, setJoinPolicy] = useState<"open" | "approval">("open")
  const [accepted, setAccepted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  function handleNameChange(value: string) {
    setName(value)
    // Keep the URL in step with the name until the person edits the URL themselves.
    if (!slugEdited) setSlug(slugify(value))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!category) {
      setCategoryError("Choose a category for your community.")
      return
    }
    if (!name.trim() || !slug.trim() || !description.trim() || !accepted) return
    setIsSubmitting(true)
    setError("")
    setCategoryError("")
    try {
      const community = await createCommunity({
        name: name.trim(),
        slug: slug.trim(),
        description,
        country: country.trim(),
        rules: rules.split("\n").map((rule) => rule.trim()).filter(Boolean),
        category,
        visibility,
        joinPolicy,
        profileImage,
        coverImage,
      })
      router.push(`/c/${community.slug}`)
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create community.")
      setIsSubmitting(false)
    }
  }

  const optionCard = (selected: boolean, disabled = false) =>
    cn(
      "flex items-start gap-3 rounded-xl border p-4 transition-colors",
      selected ? "border-primary bg-primary/5" : "border-border",
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      !selected && !disabled && "hover:border-foreground/20 hover:bg-muted/40",
    )

  return (
    <div className="min-h-screen bg-muted/30 pb-24 lg:pb-0">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-4 sm:px-6">
          <Button variant="ghost" size="sm" asChild className="-ml-2 gap-2 rounded-full text-muted-foreground">
            <Link href="/communities">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to communities
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 lg:py-12">
        <div className="min-w-0">
          <div className="mb-8">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="size-4" aria-hidden="true" />
              Make space for good conversations
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Create your community</h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              Bring people together around what matters to you. Set the tone, choose who it&apos;s for, and make it
              feel like home.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-8 rounded-2xl border bg-background p-5 sm:p-8"
          >
            {/* The basics */}
            <section className="flex flex-col gap-5" aria-labelledby="identity-heading">
              <div>
                <h2 id="identity-heading" className="text-lg font-semibold">
                  The basics
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Start with a name people will recognize.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="community-name">
                    Community name <Required />
                  </Label>
                  <Input
                    id="community-name"
                    value={name}
                    onChange={(event) => handleNameChange(event.target.value)}
                    placeholder="e.g. Kampala Creatives"
                    className="h-11 rounded-xl"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="community-slug">
                    Community URL <Required />
                  </Label>
                  <div className="flex h-11 items-center rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                    <span className="pl-3 text-sm text-muted-foreground">c/</span>
                    <Input
                      id="community-slug"
                      value={slug}
                      onChange={(event) => {
                        setSlugEdited(true)
                        setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                      }}
                      placeholder="your-community"
                      className="border-0 shadow-none focus-visible:ring-0"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="community-description">
                  Description <Required />
                </Label>
                <Textarea
                  id="community-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What brings your community together?"
                  className="min-h-28 resize-y rounded-xl leading-relaxed"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  A short, clear description helps people know they&apos;ve found their place.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="community-country">
                    Country <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <CountryCombobox
                    id="community-country"
                    value={country}
                    onChange={setCountry}
                    placeholder="Choose a country"
                    allLabel="Pan-African (no country)"
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave blank for a community serving people across Africa.
                  </p>
                </div>

                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="community-category">
                    Category <Required />
                  </Label>
                  <Select
                    value={category}
                    onValueChange={(value) => {
                      const selectedCategory = categories.find((option) => option === value)
                      if (selectedCategory) setCategory(selectedCategory)
                      setCategoryError("")
                    }}
                  >
                    <SelectTrigger
                      id="community-category"
                      aria-required="true"
                      aria-invalid={Boolean(categoryError)}
                      className="w-full"
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {categoryError && (
                    <p role="alert" className="text-sm text-destructive">
                      {categoryError}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Look */}
            <section className="flex flex-col gap-5 border-t pt-7" aria-labelledby="look-heading">
              <div>
                <h2 id="look-heading" className="text-lg font-semibold">
                  Give it a look
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">You can update these images any time.</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <ImagePicker
                  id="community-profile-image"
                  label="Community image"
                  hint="A square image works best"
                  file={profileImage}
                  onChange={setProfileImage}
                  previewClassName="size-16"
                />
                <ImagePicker
                  id="community-cover-image"
                  label="Cover image"
                  hint="A wide image works best"
                  file={coverImage}
                  onChange={setCoverImage}
                  previewClassName="h-16 w-28"
                />
              </div>
            </section>

            {/* Visibility */}
            <section className="flex flex-col gap-4 border-t pt-7" aria-labelledby="visibility-heading">
              <div>
                <h2 id="visibility-heading" className="text-lg font-semibold">
                  Who can see it?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Control whether people can discover and view this community.
                </p>
              </div>
              <RadioGroup
                aria-labelledby="visibility-heading"
                value={visibility}
                onValueChange={(value) => {
                  if (value !== "public" && value !== "private") return
                  setVisibility(value)
                  if (value === "private") setJoinPolicy("approval")
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <label className={optionCard(visibility === "public")}>
                  <RadioGroupItem value="public" className="mt-0.5" />
                  <span>
                    <span className="font-medium">Public</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      Anyone can find and view the community.
                    </span>
                  </span>
                </label>
                <label className={optionCard(visibility === "private")}>
                  <RadioGroupItem value="private" className="mt-0.5" />
                  <span>
                    <span className="font-medium">Private</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      Only members can view the community. Joining requires approval.
                    </span>
                  </span>
                </label>
              </RadioGroup>
            </section>

            {/* Join policy */}
            <section className="flex flex-col gap-4 border-t pt-7" aria-labelledby="join-policy-heading">
              <div>
                <h2 id="join-policy-heading" className="text-lg font-semibold">
                  Who can join?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose whether membership is open or reviewed by moderators.
                </p>
              </div>
              <RadioGroup
                aria-labelledby="join-policy-heading"
                value={joinPolicy}
                onValueChange={(value) => {
                  if (value === "open" || value === "approval") setJoinPolicy(value)
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                <label className={optionCard(joinPolicy === "open", visibility === "private")}>
                  <RadioGroupItem value="open" className="mt-0.5" disabled={visibility === "private"} />
                  <span>
                    <span className="font-medium">Open to all</span>
                    <span className="mt-1 block text-sm text-muted-foreground">Anyone can join immediately.</span>
                  </span>
                </label>
                <label className={optionCard(joinPolicy === "approval")}>
                  <RadioGroupItem value="approval" className="mt-0.5" />
                  <span>
                    <span className="font-medium">Requires approval</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      People request to join and moderators decide.
                    </span>
                  </span>
                </label>
              </RadioGroup>
              {visibility === "private" && (
                <p className="text-xs text-muted-foreground">Private communities always require approval to join.</p>
              )}
            </section>

            {/* Rules */}
            <section className="flex flex-col gap-4 border-t pt-7" aria-labelledby="rules-heading">
              <div>
                <h2 id="rules-heading" className="text-lg font-semibold">
                  Set the tone
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  A few clear guidelines help everyone feel welcome.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="community-rules">
                  Community rules{" "}
                  <span className="font-normal text-muted-foreground">(optional, one per line)</span>
                </Label>
                <Textarea
                  id="community-rules"
                  value={rules}
                  onChange={(event) => setRules(event.target.value)}
                  placeholder={"Be respectful and stay on topic.\nNo spam or self-promotion."}
                  className="min-h-28 resize-y rounded-xl leading-relaxed"
                />
              </div>
            </section>

            {/* Submit */}
            <div className="flex flex-col gap-5 border-t pt-7">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-muted/40 p-4 text-sm">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  required
                />
                <span>
                  I accept the{" "}
                  <Link
                    href="/rules"
                    target="_blank"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    Meetula rules and regulations
                  </Link>{" "}
                  and agree to enforce them in this community.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" asChild className="rounded-full">
                  <Link href="/communities">Cancel</Link>
                </Button>
                <Button type="submit" className="rounded-full px-6" disabled={!accepted || isSubmitting}>
                  {isSubmitting ? "Creating…" : "Create community"}
                </Button>
              </div>
            </div>
          </form>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start lg:pt-28">
          <div className="rounded-2xl border bg-background p-5">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Globe2 className="size-5" aria-hidden="true" />
            </div>
            <h2 className="font-semibold">One continent, many perspectives</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Pan-African communities are open to members from across Africa. Pick a country scope when your
              conversations are rooted in one place.
            </p>
          </div>
          <div className="rounded-2xl border bg-background p-5">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <h2 className="font-semibold">A welcoming space starts here</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Clear expectations make it easier for people to contribute, connect, and feel at home.
            </p>
          </div>
        </aside>
      </main>
    </div>
  )
}