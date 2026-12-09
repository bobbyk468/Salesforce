'use client'

import { useEffect, useState } from 'react'
import Link from '@/components/AppLink'
import { WHATSAPP_LINK } from '@/lib/constants'
import { externalRel } from '@/lib/external-rel'

function Tooltip({ text }: { text: string }) {
  return (
    <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none">
      <div className="relative bg-gray-900 text-white text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {text}
        {/* Arrow pointing right */}
        <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-gray-900" />
      </div>
    </div>
  )
}

export default function FloatingContactButtons() {
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const sync = () => setPastHero(window.scrollY > 420)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    return () => window.removeEventListener('scroll', sync)
  }, [])

  return (
    <>
      {/* WhatsApp, hidden on desktop (lg+) since the docked ContactSidebar already
          offers WhatsApp/email; on mobile, held back until the hero has scrolled
          out of view so it doesn't cover the hero CTA and stats. */}
      <div
        className={`floats-above-sticky-cta fixed z-50 group lg:hidden transition-opacity duration-200 ${pastHero ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ bottom: '9.5rem', right: '1.5rem' }}
      >
        <Tooltip text="Chat with us on WhatsApp" />
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel={externalRel(WHATSAPP_LINK)}
          aria-label="Chat on WhatsApp"
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ backgroundColor: '#25D366' }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </a>
      </div>

      {/* Contact form */}
      <div
        className={`floats-above-sticky-cta fixed z-50 group lg:hidden transition-opacity duration-200 ${pastHero ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ bottom: '5.5rem', right: '1.5rem' }}
      >
        <Tooltip text="Open contact form" />
        <Link
          href="/contact#contact-form"
          aria-label="Open contact form"
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ backgroundColor: '#032D60' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2.5" fill="white" opacity="0.15" />
            <rect x="2" y="4" width="20" height="16" rx="2.5" stroke="white" strokeWidth="1.8" />
            <path d="M2 7l10 7 10-7" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </>
  )
}
