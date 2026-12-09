'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon'
import { useLanguage } from '@/lib/LanguageContext'
import { languages } from '@/lib/i18n'
import { Room } from '@/types'
import { BookingButton } from '@/components/BookingButton'

interface HeaderProps {
  phone: string
  rooms: Room[]
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
}
export function Header({ phone, rooms, mobileMenuOpen, setMobileMenuOpen }: HeaderProps) {
  const { lang, setLang, t } = useLanguage()
  const pathname = usePathname() ?? '/'
  // Language switcher renders real anchors: crawlers can follow /ru → /az → /en,
  // while the click handler keeps the instant client-side switch.
  const rest = pathname.replace(/^\/(ru|az|en)(?=\/|$)/, '')
  const localeHref = (code: string) => `/${code}${rest}`

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2 sm:gap-3">
          <Image src="/vacationhomelogo.png" alt="ROOM Guest Houses" width={1107} height={950} className="h-10 sm:h-12 w-auto rounded" priority />
          <span className="font-bold text-sm sm:text-lg md:text-xl text-[#b8ad9a]">ROOM Guest Houses</span>
        </a>
        
        <nav className="hidden md:flex items-center gap-6">
          <a href="#rooms" className="text-white/70 hover:text-white transition-colors">{t.nav.rooms}</a>
          <a href="#gallery" className="text-white/70 hover:text-white transition-colors">{t.nav.gallery}</a>
          <a href="#contact" className="text-white/70 hover:text-white transition-colors">{t.nav.contact}</a>
        </nav>
        
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Flags */}
          <div className="flex items-center gap-1">
            {languages.map((l) => (
              <Link
                key={l.code}
                href={localeHref(l.code)}
                hrefLang={l.code}
                title={l.name}
                aria-label={l.name}
                onClick={(event) => {
                  // Keep the cookie + instant switch; the href is the crawlable fallback.
                  event.preventDefault()
                  setLang(l.code)
                }}
                className={`w-7 h-5 rounded overflow-hidden transition-all ${
                  lang === l.code
                    ? 'ring-2 ring-primary ring-offset-1 ring-offset-black'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                <Image
                  src={l.flag}
                  alt={l.name}
                  width={28}
                  height={20}
                  className="w-full h-full object-cover"
                />
              </Link>
            ))}
          </div>

          <Button asChild className="hidden sm:flex gap-2 bg-[#F7E9D7] hover:bg-[#E8D5BF] text-[#402713]">
            <a href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="w-5 h-5" />
              {t.hero.btnBook}
            </a>
          </Button>
          <BookingButton rooms={rooms} size="default" className="hidden sm:flex gap-2 bg-[#003580] hover:bg-[#002a66] text-white" />
          <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/10" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>
      
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 p-4">
          <nav className="flex flex-col gap-4">
            <a href="#rooms" className="text-white/70 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>{t.nav.rooms}</a>
            <a href="#gallery" className="text-white/70 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>{t.nav.gallery}</a>
            <a href="#contact" className="text-white/70 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>{t.nav.contact}</a>
            <Button asChild className="gap-2 bg-[#F7E9D7] hover:bg-[#E8D5BF] text-[#402713] w-full">
              <a href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="w-5 h-5" />
                {t.hero.btnBook}
              </a>
            </Button>
            <BookingButton rooms={rooms} className="gap-2 bg-[#003580] hover:bg-[#002a66] text-white w-full" />
          </nav>
        </div>
      )}
    </header>
  )
}
