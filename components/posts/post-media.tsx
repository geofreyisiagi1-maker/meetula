"use client"

import Image from "next/image"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PostMediaProps {
  title: string
  imageUrl?: string
  imageUrls?: string[]
}

export function PostMedia({ title, imageUrl, imageUrls }: PostMediaProps) {
  const images = (imageUrls?.length ? imageUrls : imageUrl ? [imageUrl] : []).filter(Boolean) as string[]
  const [activeIndex, setActiveIndex] = useState(0)
  if (!images.length) return null

  const showPrevious = () => setActiveIndex((index) => (index - 1 + images.length) % images.length)
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length)

  return <div className="mb-4">
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
      <Image src={images[activeIndex]} alt={`${title} image ${activeIndex + 1}`} fill className="object-cover" />
      {images.length > 1 && <>
        <Button type="button" variant="secondary" size="icon" className="absolute left-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-background/80" onClick={showPrevious} aria-label="Previous image"><ChevronLeft className="h-4 w-4" /></Button>
        <Button type="button" variant="secondary" size="icon" className="absolute right-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-background/80" onClick={showNext} aria-label="Next image"><ChevronRight className="h-4 w-4" /></Button>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-2 py-1 text-xs">1 / {images.length}</div>
      </>}
    </div>
  </div>
}
