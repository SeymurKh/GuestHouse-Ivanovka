import { describe, it, expect } from 'vitest'
import {
  absoluteUrl,
  averageRating,
  buildBreadcrumbList,
  buildLodgingGraph,
  buildRoomPageGraph,
  LODGING_ID,
  ORGANIZATION_ID,
  SITE_URL,
  WEBSITE_ID,
} from '../lib/seo'
import type { Review, Room, SiteData } from '@/types'

const room: Room = {
  id: 'r1',
  name: JSON.stringify({ ru: 'Дом у гор', az: 'Dağ evi', en: 'Mountain house' }),
  description: JSON.stringify({ ru: 'Описание дома', az: 'Evin təsviri', en: 'House description' }),
  conditions: JSON.stringify({ ru: 'Заезд 14:00', az: 'Giriş 14:00', en: 'Check-in 14:00' }),
  advantages: { ru: ['Бассейн'], az: ['Hovuz'], en: ['Pool'] },
  price: 140,
  capacity: 5,
  amenities: { ru: ['Wi-Fi', 'Бассейн'], az: ['Wi-Fi'], en: ['Wi-Fi', 'Pool'] },
  images: ['/images/house-01.jpg', '/images/house-02.jpg'],
  bookingUrl: 'https://www.booking.com/hotel/az/house.html',
  slug: 'house',
  isAvailable: true,
  createdAt: '2026-11-01 10:00:00',
  updatedAt: '2026-11-01 10:00:00',
}

const reviews: Review[] = [
  { id: 'v1', guestName: 'Aysel', rating: 5, comment: 'Отлично', isApproved: true, createdAt: '2026-11-02 12:00:00' },
  { id: 'v2', guestName: 'Ivan', rating: 4, comment: 'Хорошо', isApproved: true, createdAt: '2026-11-03 12:00:00' },
]

const data: SiteData = {
  rooms: [room],
  reviews,
  settings: {
    phone: '+994508080069',
    email: 'book@roomguesthouse.com',
    address: '',
    instagram: 'https://www.instagram.com/roomguesthouses/',
  },
  gallery: ['/images/gallery-01.jpg'],
}

type Node = Record<string, any>
const graphOf = (result: unknown) => (result as { '@graph': Node[] })['@graph']

describe('seo helpers', () => {
  it('absolutizes local paths and keeps external URLs untouched', () => {
    expect(absoluteUrl('/images/a.jpg')).toBe(`${SITE_URL}/images/a.jpg`)
    expect(absoluteUrl('images/a.jpg')).toBe(`${SITE_URL}/images/a.jpg`)
    expect(absoluteUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg')
    expect(absoluteUrl('')).toBe(SITE_URL)
  })

  it('averages valid ratings and ignores invalid ones', () => {
    expect(averageRating(reviews)).toEqual({ value: 4.5, count: 2 })
    expect(averageRating([])).toBeNull()
  })

  it('numbers breadcrumb items from 1 and absolutizes urls', () => {
    const crumbs = buildBreadcrumbList([
      { name: 'Home', url: '/ru' },
      { name: 'House', url: '/ru/rooms/house' },
    ]) as Node

    expect(crumbs['@type']).toBe('BreadcrumbList')
    expect(crumbs.itemListElement).toHaveLength(2)
    expect(crumbs.itemListElement[0]).toMatchObject({ position: 1, item: `${SITE_URL}/ru` })
    expect(crumbs.itemListElement[1]).toMatchObject({
      position: 2,
      item: `${SITE_URL}/ru/rooms/house`,
    })
  })
})

describe('buildLodgingGraph', () => {
  const graph = graphOf(buildLodgingGraph(data, 'en'))

  it('links Organization, WebSite and LodgingBusiness by @id', () => {
    expect(graph).toHaveLength(3)
    expect(graph[0]).toMatchObject({ '@type': 'Organization', '@id': ORGANIZATION_ID })
    expect(graph[1]).toMatchObject({ '@type': 'WebSite', '@id': WEBSITE_ID })
    expect(graph[1].publisher).toEqual({ '@id': ORGANIZATION_ID })
    expect(graph[2]).toMatchObject({ '@type': 'LodgingBusiness', '@id': LODGING_ID })
  })

  it('carries the property facts Google expects for lodging', () => {
    const lodging = graph[2]
    expect(lodging.checkinTime).toBe('14:00')
    expect(lodging.checkoutTime).toBe('12:00')
    expect(lodging.numberOfRooms).toBe(1)
    expect(lodging.priceRange).toBe('140 AZN')
    expect(lodging.currenciesAccepted).toBe('AZN')
    expect(lodging.hasMap).toContain('google.com/maps')
    expect(lodging.address).toMatchObject({ addressLocality: 'İvanovka', addressCountry: 'AZ' })
  })

  it('adds aggregateRating and reviews from the database', () => {
    expect(graph[2].aggregateRating).toMatchObject({
      '@type': 'AggregateRating',
      ratingValue: 4.5,
      reviewCount: 2,
    })
    expect(graph[2].review).toHaveLength(2)
    expect(graph[2].review[0]).toMatchObject({
      '@type': 'Review',
      author: { '@type': 'Person', name: 'Aysel' },
      reviewRating: { ratingValue: 5 },
    })
  })

  it('describes every offer with itemOffered and availability', () => {
    const offer = graph[2].makesOffer[0]
    expect(offer).toMatchObject({
      '@type': 'Offer',
      price: 140,
      priceCurrency: 'AZN',
      availability: 'https://schema.org/InStock',
      itemOffered: { '@type': 'HotelRoom', occupancy: { maxValue: 5 } },
    })
    expect(offer.url).toBe(`${SITE_URL}/en/rooms/house`)
  })

  it('uses real photos, localized amenities and external profiles', () => {
    const lodging = graph[2]
    expect(lodging.image).toEqual([
      `${SITE_URL}/images/house-01.jpg`,
      `${SITE_URL}/images/house-02.jpg`,
    ])
    expect(lodging.amenityFeature.map((item: Node) => item.name)).toEqual(['Wi-Fi', 'Pool'])
    expect(lodging.sameAs).toContain('https://www.instagram.com/roomguesthouses/')
    expect(lodging.sameAs).toContain('https://www.booking.com/hotel/az/house.html')
  })

  it('omits rating markup when there are no reviews', () => {
    const empty = graphOf(buildLodgingGraph({ ...data, reviews: [] }, 'ru'))[2]
    expect(empty.aggregateRating).toBeUndefined()
    expect(empty.review).toBeUndefined()
  })
})


describe('buildRoomPageGraph', () => {
  const graph = graphOf(buildRoomPageGraph(room, 'az', data.settings))

  it('links the house to the LodgingBusiness node', () => {
    expect(graph[0]).toMatchObject({
      '@type': 'Hotel',
      containedInPlace: { '@id': LODGING_ID },
      inLanguage: 'az',
    })
    expect(graph[0].url).toBe(`${SITE_URL}/az/rooms/house`)
  })

  it('uses the localized name and occupancy in the offer', () => {
    expect(graph[0].name).toBe('Dağ evi')
    expect(graph[0].makesOffer.itemOffered).toMatchObject({
      '@type': 'HotelRoom',
      name: 'Dağ evi',
      occupancy: { '@type': 'QuantitativeValue', maxValue: 5 },
    })
  })

  it('emits breadcrumbs for the house page', () => {
    expect(graph[1]).toMatchObject({ '@type': 'BreadcrumbList' })
    expect(graph[1].itemListElement).toHaveLength(2)
    expect(graph[1].itemListElement[1].item).toBe(`${SITE_URL}/az/rooms/house`)
  })
})

