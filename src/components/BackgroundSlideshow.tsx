'use client'

import Image from 'next/image'
import { useState, useEffect } from 'react'
import { bgImages } from '@/lib/content-manifest'

const INTERVAL_MS = 8000

// Fixed full-page background slideshow with crossfade.
// Uses next/image so photos are served resized + compressed (the originals are ~1 MB each).
export function BackgroundSlideshow() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (bgImages.length <= 1) return
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % bgImages.length)
    }, INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  if (bgImages.length === 0) return null

  return (
    <div aria-hidden className="fixed -inset-5 z-0">
      {bgImages.map((src, idx) => (
        <div
          key={src}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{ opacity: idx === active ? 1 : 0 }}
        >
          <Image
            src={src}
            alt=""
            fill
            sizes="100vw"
            priority={idx === 0}
            loading={idx === 0 ? 'eager' : 'lazy'}
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}
