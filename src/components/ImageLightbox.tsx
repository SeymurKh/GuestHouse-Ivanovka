'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ImageLightboxProps {
  images: string[]
  index: number | null
  onIndexChange: (index: number | null) => void
  title?: string
  description?: string
}

// Full-screen photo viewer with arrows, keyboard (←/→/Esc), swipe and a counter.
// Used by the neighbourhood gallery, the room modal and the room page.
export function ImageLightbox({
  images,
  index,
  onIndexChange,
  title = '',
  description = '',
}: ImageLightboxProps) {
  const open = index !== null && images.length > 0
  const touchStart = useRef<number | null>(null)

  const step = useCallback(
    (delta: number) => {
      if (index === null || images.length === 0) return
      onIndexChange((index + delta + images.length) % images.length)
    },
    [index, images.length, onIndexChange]
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, step])

  // Preload neighbours so paging feels instant
  useEffect(() => {
    if (!open || index === null || images.length < 2) return
    const targets = [images[(index + 1) % images.length], images[(index - 1 + images.length) % images.length]]
    const preloaded = targets.map((src) => {
      const img = new window.Image()
      // 1080 matches the largest width the lightbox renders and is 3x cheaper to
      // generate than the old 1920 request.
      img.src = `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`
      return img
    })
    return () => preloaded.forEach((img) => { img.src = '' })
  }, [open, index, images])

  if (!open || index === null) return null

  return (
    <Dialog open onOpenChange={(isOpen) => { if (!isOpen) onIndexChange(null) }}>
      <DialogContent className="max-w-[96vw] sm:max-w-[92vw] lg:max-w-[86vw] bg-black/95 border-white/10 p-2 sm:p-4">
        <DialogTitle className="sr-only">{title || 'Фотографии'}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>

        <div
          className="relative w-full h-[70vh] sm:h-[82vh]"
          onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null }}
          onTouchEnd={(event) => {
            const start = touchStart.current
            touchStart.current = null
            if (start === null) return
            const end = event.changedTouches[0]?.clientX ?? start
            const delta = end - start
            if (Math.abs(delta) > 50) step(delta < 0 ? 1 : -1)
          }}
        >
          <Image
            src={images[index]}
            alt={`${title} — ${index + 1}`}
            fill
            sizes="(max-width: 768px) 96vw, 86vw"
            className="object-contain"
            priority
          />

          {images.length > 1 && (
            <>
              <button
                onClick={() => step(-1)}
                aria-label="Предыдущее фото"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() => step(1)}
                aria-label="Следующее фото"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white text-sm px-3 py-1 rounded-full">
            {index + 1} / {images.length}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
