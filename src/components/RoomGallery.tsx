'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ZoomIn } from 'lucide-react'
import { ImageLightbox } from './ImageLightbox'

const VISIBLE_COUNT = 6

// Server pages render this client component: click any photo to browse the whole album.
export function RoomGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const visible = images.slice(0, VISIBLE_COUNT)
  const remaining = images.length - visible.length

  if (images.length === 0) return null

  return (
    <>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-2">
        {visible.map((src, i) => {
          const isMore = i === visible.length - 1 && remaining > 0
          return (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${name} — ${i + 1}`}
              className="relative h-40 md:h-56 overflow-hidden rounded-xl group cursor-zoom-in"
            >
              <Image
                src={src}
                alt={`${name} — ${i + 1}`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                priority={i === 0}
              />
              {isMore ? (
                <div className="absolute inset-0 bg-black/55 group-hover:bg-black/70 transition-colors flex flex-col items-center justify-center text-white">
                  <ZoomIn className="w-5 h-5 mb-1" />
                  <span className="text-xl font-bold leading-none">+{remaining}</span>
                </div>
              ) : (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )}
            </button>
          )
        })}
      </div>

      <ImageLightbox images={images} index={index} onIndexChange={setIndex} title={name} />
    </>
  )
}
