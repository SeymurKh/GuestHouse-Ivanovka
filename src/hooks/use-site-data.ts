'use client'

import { useState, useEffect, useMemo } from 'react'
import { Room, Review, RoomImage, GalleryImage, SiteData } from '@/types'
import { parseImages } from '@/lib/parse'
import { demoRooms, demoReviews, demoSettings } from '@/lib/demo-data'
import { galleryImages as demoGalleryImages } from '@/lib/content-manifest'

const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/roomguesthouses/'

// Deterministic hash-based ordering: identical on the server and the client,
// so the hero slider order matches during hydration.
function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function deterministicShuffle<T>(items: T[], keyOf: (item: T) => string): T[] {
  return [...items].sort((a, b) => hashString(keyOf(a)) - hashString(keyOf(b)))
}

// Accepts server-rendered data (SiteData). When omitted (demo mode / legacy usage),
// falls back to client-side fetching as before.
export function useSiteData(initial?: SiteData) {
  const [rooms, setRooms] = useState<Room[]>(initial?.rooms ?? [])
  const [reviews, setReviews] = useState<Review[]>(initial?.reviews ?? [])
  const [phone, setPhone] = useState(initial?.settings.phone || '+994508080069')
  const [email, setEmail] = useState(initial?.settings.email || 'roomcommunityofficial@gmail.com')
  const [address, setAddress] = useState(initial?.settings.address ?? '')
  const [instagram, setInstagram] = useState(initial?.settings.instagram || DEFAULT_INSTAGRAM_URL)
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? [])
  const [loading, setLoading] = useState(!initial)

  // Hero slider: 5 photos from each room, deterministically shuffled together (10 total)
  const allRoomImages: RoomImage[] = useMemo(() => {
    const picked = rooms.flatMap((room) =>
      deterministicShuffle(parseImages(room.images), (img) => `${room.id}:${img}`)
        .slice(0, 5)
        .map((img) => ({
          image: img,
          roomName: room.name,
          price: room.price,
          capacity: room.capacity,
          roomId: room.id,
        }))
    )
    return deterministicShuffle(picked, (item) => `${item.roomId}:${item.image}`)
  }, [rooms])

  // Initialize data (skipped when the server already provided it)
  useEffect(() => {
    if (initial) return

    async function loadData() {
      // Demo mode: use static data (for Vercel deployment without database)
      if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
        setRooms(demoRooms)
        setReviews(demoReviews)
        if (demoSettings.phone) setPhone(demoSettings.phone)
        if (demoSettings.email) setEmail(demoSettings.email)
        if (demoSettings.address) setAddress(demoSettings.address)
        if (demoSettings.instagram) setInstagram(demoSettings.instagram)
        setGallery(demoGalleryImages)
        setLoading(false)
        return
      }

      try {
        const [roomsRes, reviewsRes, settingsRes, galleryRes] = await Promise.all([
          fetch('/api/rooms'),
          fetch('/api/reviews'),
          fetch('/api/settings'),
          fetch('/api/gallery'),
        ])

        if (roomsRes.ok) {
          const roomsData = await roomsRes.json()
          if (Array.isArray(roomsData)) setRooms(roomsData)
        }

        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json()
          if (Array.isArray(reviewsData)) setReviews(reviewsData.slice(0, 5))
        }

        if (settingsRes.ok) {
          const settingsData = await settingsRes.json()
          if (settingsData?.phone) setPhone(settingsData.phone)
          if (settingsData?.email) setEmail(settingsData.email)
          if (settingsData?.address) setAddress(settingsData.address || '')
          if (settingsData?.instagram) setInstagram(settingsData.instagram)
        }

        if (galleryRes.ok) {
          const galleryData: GalleryImage[] = await galleryRes.json()
          if (Array.isArray(galleryData)) {
            setGallery(galleryData.map((g) => g.url))
          }
        }
      } catch (error) {
        console.error('[Load Data Error]', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [initial])

  const refreshReviews = async () => {
    try {
      const res = await fetch('/api/reviews')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) setReviews(data.slice(0, 5))
      }
    } catch {
      // Failed to refresh reviews
    }
  }

  const refreshSettings = async () => {
    try {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const data = await res.json()
        if (data?.phone) setPhone(data.phone)
        if (data?.email) setEmail(data.email)
        setAddress(data?.address || '')
        setInstagram(data?.instagram || DEFAULT_INSTAGRAM_URL)
      }
    } catch {
      // Failed to refresh settings
    }
  }

  const refreshGallery = async () => {
    try {
      const res = await fetch('/api/gallery')
      if (res.ok) {
        const data: GalleryImage[] = await res.json()
        if (Array.isArray(data)) setGallery(data.map((g) => g.url))
      }
    } catch {
      // Failed to refresh gallery
    }
  }

  return {
    rooms,
    setRooms,
    reviews,
    setReviews,
    phone,
    email,
    address,
    instagram,
    gallery,
    loading,
    allRoomImages,
    refreshReviews,
    refreshSettings,
    refreshGallery,
  }
}

export type { SiteSettingsData } from '@/types'
