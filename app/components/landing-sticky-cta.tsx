'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'

/** Phone-only bar that appears once the hero has scrolled away, so buying or a free trial is always one tap away. */
export function LandingStickyCta({ priceFrom }: { priceFrom?: string }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('beranda-hero')
    const footer = document.querySelector('.landing-footer')
    if (!hero) return
    let pastHero = false, atFooter = false
    const update = () => setShow(pastHero && !atFooter)
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === hero) pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0
        else atFooter = entry.isIntersecting
      }
      update()
    })
    observer.observe(hero)
    if (footer) observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing-sticky" data-show={show || undefined} aria-hidden={!show}>
      <Link href="/register" className="atlas-button" tabIndex={show ? 0 : -1}>
        <Sparkles size={16} aria-hidden="true" /> Coba gratis
      </Link>
      <a href="#paket" className="atlas-button atlas-button--primary" tabIndex={show ? 0 : -1}>
        <span className="landing-sticky-label">Beli paket{priceFrom ? <small>mulai {priceFrom}</small> : null}</span> <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
  )
}
