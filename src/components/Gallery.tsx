'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { ZoomIn } from 'lucide-react'
import { useLanguage } from '@/lib/LanguageContext'
import { ImageLightbox } from './ImageLightbox'

// Photos visible in the grid; the rest open in the lightbox via the "+N" tile
const TEASER_COUNT = 8

// Varied tile spans for a masonry-like grid (grid-flow-dense fills the gaps)
function spanFor(i: number): string {
  if (i % 7 === 0) return 'col-span-2 row-span-2'
  if (i % 5 === 3) return 'row-span-2'
  if (i % 3 === 2) return 'col-span-2'
  return ''
}

interface GalleryProps {
  images: string[]
}

export function Gallery({ images }: GalleryProps) {
  const { t } = useLanguage()
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (images.length === 0) {
    return (
      <section id="gallery" className="relative z-10 min-h-screen flex items-center py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8" data-reveal>
            <Badge className="mb-4">{t.gallery.badge}</Badge>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-[#b8ad9a]">{t.gallery.title}</h2>
            <p className="text-white/70 max-w-2xl mx-auto text-sm md:text-base">
              {t.gallery.description}
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="gallery" className="relative z-10 min-h-screen flex items-center py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8" data-reveal>
          <Badge className="mb-4">{t.gallery.badge}</Badge>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-[#b8ad9a]">{t.gallery.title}</h2>
          <p className="text-white/70 max-w-2xl mx-auto text-sm md:text-base">
            {t.gallery.description}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[140px] md:auto-rows-[180px] gap-3 max-w-5xl mx-auto" data-reveal>
          {images.slice(0, TEASER_COUNT).map((src, i) => {
            const remaining = images.length - TEASER_COUNT
            const showMore = i === TEASER_COUNT - 1 && remaining > 0
            return (
              <button
                key={src}
                onClick={() => setLightboxIndex(i)}
                className={`relative overflow-hidden rounded-xl group cursor-pointer ${spanFor(i)}`}
                aria-label={`${t.gallery.title} — ${i + 1}`}
              >
                <Image
                  src={src}
                  alt={`${t.gallery.title} — ${i + 1}`}
                  fill
                  loading="lazy"
                  quality={50}
                  sizes="(max-width: 768px) 50vw, 250px"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {showMore ? (
                  <div className="absolute inset-0 bg-black/55 group-hover:bg-black/70 transition-colors flex flex-col items-center justify-center text-white">
                    <ZoomIn className="w-6 h-6 mb-1" />
                    <span className="text-2xl font-bold leading-none">+{remaining}</span>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <ImageLightbox
        images={images}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
        title={t.gallery.title}
        description={t.gallery.description}
      />
    </section>
  )
}
