// Types for Guest House application

export type LocalizedValue = string | { ru?: string | string[]; az?: string | string[]; en?: string | string[] }

export type JsonArrayOrObject = string | string[] | Record<string, unknown>

export interface Room {
  id: string
  name: string
  description: string
  conditions: string
  advantages: JsonArrayOrObject
  price: number
  capacity: number
  amenities: JsonArrayOrObject
  images: string[]
  bookingUrl: string
  slug?: string
  isAvailable: boolean
  createdAt?: string
  updatedAt?: string
}

export interface Review {
  id: string
  guestName: string
  rating: number
  comment: string
  isApproved: boolean
  createdAt: string
}

export interface GalleryImage {
  id: string
  url: string
  sortOrder: number
  createdAt: string
}

export interface RoomImage {
  image: string
  roomName: string
  price: number
  capacity: number
  roomId: string
}

// Site settings as rendered by the UI (address is a localized JSON string)
export interface SiteSettingsData {
  phone: string
  email: string
  address: string
  instagram: string
}

// Full content payload rendered on the server and handed to the client page
export interface SiteData {
  rooms: Room[]
  reviews: Review[]
  settings: SiteSettingsData
  gallery: string[]
}

