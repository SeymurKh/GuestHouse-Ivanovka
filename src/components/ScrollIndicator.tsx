'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { ChevronDown, Minus } from 'lucide-react'

const TOP_THRESHOLD = 0.02
const BOTTOM_THRESHOLD = 0.95

// Only boolean/enum state is stored: the previous version kept raw scroll progress in
// state, so every scroll event re-rendered the component and forced a layout read.
export function ScrollIndicator() {
  const [isAtTop, setIsAtTop] = useState(true)
  const [isAtBottom, setIsAtBottom] = useState(false)
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)

  const sectionsRef = useRef<HTMLElement[]>([])
  const frameRef = useRef<number | null>(null)

  useEffect(() => {
    sectionsRef.current = Array.from(document.querySelectorAll<HTMLElement>('section'))

    const measure = () => {
      frameRef.current = null

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? scrollTop / docHeight : 0

      setIsAtTop(progress < TOP_THRESHOLD)
      setIsAtBottom(progress > BOTTOM_THRESHOLD)

      const middle = window.innerHeight / 2
      let index = 0
      sectionsRef.current.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= middle) index = i
      })
      setCurrentSectionIndex(index)
    }

    // One measurement per animation frame instead of one per scroll event.
    const schedule = () => {
      if (frameRef.current !== null) return
      frameRef.current = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
    }
  }, [])

  // Scroll to next section
  const scrollToNextSection = useCallback(() => {
    const sections = sectionsRef.current

    if (currentSectionIndex < sections.length - 1) {
      sections[currentSectionIndex + 1]?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [currentSectionIndex])

  // Scroll to top
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Hide when near top - show initial arrow
  if (isAtTop) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 animate-bounce">
        <div 
          className="w-10 h-10 rounded-full bg-primary/10 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-primary/20 transition-colors" 
          onClick={scrollToNextSection}
        >
          <ChevronDown className="w-6 h-6 text-primary" />
        </div>
      </div>
    )
  }

  // Show line/dash at bottom - click to go to top
  if (isAtBottom) {
    return (
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40">
        <div 
          className="w-10 h-10 rounded-full bg-foreground/10 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-foreground/20 transition-colors" 
          onClick={scrollToTop}
        >
          <Minus className="w-6 h-6 text-foreground" />
        </div>
      </div>
    )
  }

  // Show arrow pointing down (scrolling) - go to next section
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 transition-all duration-300">
      <div 
        className="w-10 h-10 rounded-full bg-primary/10 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-primary/20 transition-colors"
        onClick={scrollToNextSection}
      >
        <ChevronDown className="w-6 h-6 text-primary" />
      </div>
    </div>
  )
}
