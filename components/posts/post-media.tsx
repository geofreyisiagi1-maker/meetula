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

const DEFAULT_RATIO = 16 / 9

export function PostMedia({ title, imageUrl, imageUrls }: PostMediaProps) {
  const images = (imageUrls?.length ? imageUrls : imageUrl ? [imageUrl] : []).filter(Boolean) as string[]
  const [activeIndex, setActiveIndex] = useState(0)
  const [ratios, setRatios] = useState<Record<string, number>>({})
  if (!images.length) return null

  const src = images[activeIndex]
  const ratio = ratios[src] ?? DEFAULT_RATIO

  const showPrevious = () => setActiveIndex((index) => (index - 1 + images.length) % images.length)
  const showNext = () => setActiveIndex((index) => (index + 1) % images.length)

  return (
    <div className="w-full min-w-0">
      <div
        className="relative w-full overflow-hidden rounded-lg bg-muted"
        style={{ aspectRatio: ratio }}
      >
        <Image
          key={src}
          src={src}
          alt={`${title} image ${activeIndex + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, 700px"
          className="object-cover"
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget
            if (naturalWidth && naturalHeight) {
              setRatios((prev) =>
                prev[src] ? prev : { ...prev, [src]: naturalWidth / naturalHeight }
              )
            }
          }}
        />

        {images.length > 1 && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute left-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-background/80"
              onClick={showPrevious}
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute right-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-background/80"
              onClick={showNext}
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-2 py-1 text-xs">
              {activeIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
    </div>
  )
}