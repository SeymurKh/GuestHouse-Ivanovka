import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, Check, MapPin, Users } from 'lucide-react'
import { getRooms, getSettings } from '@/lib/data'
import { getLocalizedValue } from '@/lib/localize'
import { parseImages, parseLocalizedAdvantages, parseLocalizedAmenities } from '@/lib/parse'

const SITE_URL = 'https://roomguesthouse.com'

export const revalidate = 300

interface RoomPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getRooms()
    .filter((room) => room.slug)
    .map((room) => ({ slug: room.slug as string }))
}

export async function generateMetadata({ params }: RoomPageProps): Promise<Metadata> {
  const { slug } = await params
  const room = getRooms().find((item) => item.slug === slug)
  if (!room) return { title: 'Дом не найден' }

  const name = getLocalizedValue(room.name, 'ru', 'Гостевой дом')
  const description = getLocalizedValue(room.description, 'ru', '').slice(0, 300)
  const image = parseImages(room.images)[0]

  return {
    title: `${name} — ${room.price} AZN за ночь`,
    description,
    alternates: { canonical: `/rooms/${slug}` },
    openGraph: {
      title: `${name} — ${room.price} AZN за ночь`,
      description,
      url: `${SITE_URL}/rooms/${slug}`,
      images: image ? [image] : undefined,
      type: 'website',
    },
  }
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { slug } = await params
  const room = getRooms().find((item) => item.slug === slug)
  if (!room) notFound()

  const settings = getSettings()
  const name = getLocalizedValue(room.name, 'ru', 'Гостевой дом')
  const description = getLocalizedValue(room.description, 'ru', '')
  const conditions = getLocalizedValue(room.conditions, 'ru', '')
  const advantages = parseLocalizedAdvantages(room.advantages, 'ru')
  const amenities = parseLocalizedAmenities(room.amenities, 'ru')
  const images = parseImages(room.images)
  const whatsapp = `https://wa.me/${settings.phone.replace(/[^0-9]/g, '')}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name,
    description,
    url: `${SITE_URL}/rooms/${slug}`,
    image: images.slice(0, 6).map((src) => `${SITE_URL}${src}`),
    telephone: settings.phone,
    email: settings.email || undefined,
    priceRange: `${room.price} AZN`,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'AZ',
      addressRegion: 'İsmayıllı',
      addressLocality: 'İvanovka',
    },
    amenityFeature: amenities.map((amenity) => ({
      '@type': 'LocationFeatureSpecification',
      name: amenity,
      value: true,
    })),
    makesOffer: {
      '@type': 'Offer',
      price: room.price,
      priceCurrency: 'AZN',
      url: room.bookingUrl || `${SITE_URL}/rooms/${slug}`,
    },
  }

  return (
    <main className="min-h-screen bg-[#1b1208] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <h1 className="mt-4 text-3xl md:text-4xl font-bold text-[#b8ad9a]">{name}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-primary px-3 py-1">{room.price} AZN / ночь</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1">
            <Users className="w-3 h-3" /> до {room.capacity} гостей
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1">
            <MapPin className="w-3 h-3" /> Ивановка, Исмаиллы
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-2">
          {images.slice(0, 6).map((src, index) => (
            <div key={src} className="relative h-40 md:h-56 overflow-hidden rounded-xl">
              <Image
                src={src}
                alt={`${name} — фото ${index + 1}`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#25D366] px-5 py-3 text-center font-medium text-white hover:bg-[#20BD5A]"
          >
            Забронировать в WhatsApp
          </a>
          {room.bookingUrl && (
            <a
              href={room.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#003580] px-5 py-3 text-center font-medium text-white hover:bg-[#002a66]"
            >
              Забронировать на Booking.com
            </a>
          )}
        </div>

        {description && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-[#b8ad9a]">Описание</h2>
            <p className="mt-2 whitespace-pre-line text-white/80">{description}</p>
          </section>
        )}

        {advantages.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-[#b8ad9a]">Преимущества</h2>
            <ul className="mt-2 grid sm:grid-cols-2 gap-2">
              {advantages.map((item) => (
                <li key={item} className="flex items-center gap-2 text-white/80">
                  <Check className="w-4 h-4 text-[#c49a6c]" /> {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {amenities.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-[#b8ad9a]">Удобства</h2>
            <ul className="mt-2 grid sm:grid-cols-2 gap-2">
              {amenities.map((item) => (
                <li key={item} className="rounded-lg bg-white/5 px-3 py-2 text-white/80">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {conditions && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-[#b8ad9a]">Условия проживания</h2>
            <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-white/5 p-4 font-sans text-white/80">
              {conditions}
            </pre>
          </section>
        )}

        <p className="mt-10 text-sm text-white/50">
          © {new Date().getFullYear()} ROOM Guest Houses — гостевые дома в Ивановке, Исмаиллы.
        </p>
      </div>
    </main>
  )
}
