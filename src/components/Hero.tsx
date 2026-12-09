'use client'

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trees, Home, Users } from 'lucide-react'
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon'
import { RoomImage, Room } from '@/types'
import { useLanguage } from '@/lib/LanguageContext'
import { getLocalizedValue } from '@/lib/localize'
import { BookingButton } from '@/components/BookingButton'

interface HeroProps {
  phone: string
  allRoomImages: RoomImage[]
  currentSlide: number
  setCurrentSlide: (index: number) => void
  rooms: Room[]
  onRoomClick?: (room: Room) => void
}

export function Hero({ phone, allRoomImages, currentSlide, setCurrentSlide, rooms }: HeroProps) {
  const { t, lang } = useLanguage()

  return (
    <section className="relative z-10 min-h-screen flex items-start lg:items-center pt-20 pb-8">
      <div className="container mx-auto px-4 h-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start lg:items-center min-h-[calc(100vh-8rem)]">
          {/* Left Side - Welcome Text */}
          <div className="space-y-6 lg:space-y-8">
            <Badge className="bg-[#cccbca]/20 text-[#cccbca] border-[#cccbca]/30">
              <Trees className="w-3 h-3 mr-1" />
              {t.hero.location}
            </Badge>
            <h1 className="text-[#b8ad9a]">
              <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                {t.hero.title1}<br />
                {t.hero.title2}
              </span>
              {/* Keyword line inside the H1: the brand alone gives search engines nothing to match. */}
              <span className="mt-3 block text-base sm:text-lg font-semibold text-[#cccbca]">
                {t.hero.h1Suffix}
              </span>
            </h1>
            <p className="text-xl md:text-2xl font-medium text-white/90 max-w-lg">
              {t.hero.subtitle}
            </p>
            <p className="hidden sm:block text-base md:text-lg text-[#cccbca] max-w-lg">
              {t.hero.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-2 sm:mt-0">
              <Button asChild size="lg" className="gap-2 bg-primary hover:bg-primary/90 px-8">
                <a href="#rooms">
                  <Home className="w-5 h-5" />
                  {t.hero.btnRooms}
                </a>
              </Button>
              <Button asChild size="lg" className="gap-2 bg-[#F7E9D7] hover:bg-[#E8D5BF] text-[#402713] px-8">
                <a href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="w-5 h-5" />
                  {t.hero.btnBook}
                </a>
              </Button>
              <BookingButton rooms={rooms} size="lg" className="gap-2 bg-[#003580] hover:bg-[#002a66] text-white px-8" />
            </div>
          </div>

            {/* Right Side - Sliding Images */}
          <div className="relative h-[150px] sm:h-[400px] md:h-[450px] lg:h-[500px] mt-auto lg:mt-0">
            <div className="absolute inset-0 flex items-center justify-center">
              {allRoomImages.map((item, idx) => {
                const total = allRoomImages.length
                const diff = (idx - currentSlide + total) % total
                const isPrevious = total > 1 && diff === total - 1
                const isActive = diff === 0

                // Every slide is absolutely stacked, so all of them count as "in viewport"
                // and the browser downloaded all photos at once (6 × 1080px on a phone).
                // Only the active slide and its two neighbours are mounted — and they are
                // loaded eagerly: an off-screen, lazily-loaded slide only starts downloading
                // when it slides in, which is exactly the visible jump between slides.
                if (total > 2 && !isActive && !isPrevious && diff !== 1) return null

                const roomData = rooms.find(r => r.id === item.roomId)
                const roomName = roomData ? getLocalizedValue(roomData.name, lang, item.roomName) : item.roomName

                return (
                  <div
                    key={`${item.roomId}-${idx}`}
                    className={`absolute w-full max-w-md transition-[opacity,translate,scale] duration-1000 ease-in-out ${
                      isActive
                        ? 'opacity-100 translate-x-0 scale-100'
                        : isPrevious
                          ? 'opacity-0 -translate-x-full scale-95'
                          : 'opacity-0 translate-x-full scale-95'
                    }`}
                  >
                    <div
                      className="overflow-hidden rounded-2xl shadow-2xl transition-all duration-300"
                    >
                      <div className="relative h-36 sm:h-64">
                        <Image
                          src={item.image || '/images/hero-bg.jpg'}
                          alt={roomName}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 448px"
                          quality={70}
                          className="object-cover"
                          priority={idx === 0}
                          loading="eager"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-white text-lg sm:text-xl font-semibold mb-1">{roomName}</h3>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-primary text-white border-0">{item.price} {t.hero.perNight}</Badge>
                            <Badge variant="secondary" className="bg-white/20 text-white border-0">
                              <Users className="w-3 h-3 mr-1" />
                              {item.capacity}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Slide Indicators */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 hidden sm:flex gap-2 flex-wrap justify-center max-w-[200px]">
              {allRoomImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === currentSlide ? 'bg-primary w-6' : 'bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
