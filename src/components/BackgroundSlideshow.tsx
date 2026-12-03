'use client'

import Image from 'next/image'
import { useState, useEffect } from 'react'
import { bgImages } from '@/lib/content-manifest'

const INTERVAL_MS = 8000

// Fixed full-page background slideshow with crossfade.
// Uses next/image so photos are served resized + compressed (the originals are ~1 MB each).
export function BackgroundSlideshow() {
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const onLoad = () => setReady(true)
    if (document.readyState === 'complete') {
      const id = window.setTimeout(onLoad, 0)
      return () => window.clearTimeout(id)
    }
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  useEffect(() => {
    if (bgImages.length <= 1) return
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % bgImages.length)
    }, INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  if (bgImages.length === 0) return null

  // Keep only the outgoing and the incoming photo mounted: four full-screen layers
  // cost a lot of GPU memory on phones and made scrolling stutter.
  const previous = bgImages.length > 1 ? (active - 1 + bgImages.length) % bgImages.length : active

  return (
    <div aria-hidden className="fixed -inset-5 z-0">
      {bgImages.map((src, idx) => {
        if (idx !== active && idx !== previous) return null
        // Only the first background competes with LCP; the rest load after the page is ready
        if (idx !== 0 && !ready) return null
        return (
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
              quality={50}
              priority={idx === 0}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="object-cover"
            />
          </div>
        )
      })}
    </div>
  )
}
