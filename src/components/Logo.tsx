import React from 'react'

export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role="img" aria-label="FACTORY IQ">
      <defs>
        <linearGradient id="fiqGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc247" />
          <stop offset="55%" stopColor="#f7a928" />
          <stop offset="100%" stopColor="#ff6a00" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="13" fill="url(#fiqGrad)" />
      <rect x="1" y="1" width="46" height="46" rx="13" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1" />
      {/* three rising bars: production intelligence */}
      <rect x="12" y="26" width="6.4" height="10" rx="2" fill="#101418" />
      <rect x="21" y="20" width="6.4" height="16" rx="2" fill="#101418" />
      <rect x="30" y="13" width="6.4" height="23" rx="2" fill="#101418" />
      {/* sensor pulse */}
      <path d="M12 12.5h4.2l2.2-3.2 2.6 6.2 2.2-3h3.2" fill="none" stroke="#101418" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" opacity=".5" />
    </svg>
  )
}

export function Logo({ size = 40, showText = true, subtitle }: { size?: number; showText?: boolean; subtitle?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      {showText && (
        <span className="leading-tight whitespace-nowrap">
          <span className="display-latin block text-[17px] font-extrabold tracking-tight">FACTORY IQ</span>
          <span className="block text-[10px] text-faint tracking-[.16em]">{subtitle ?? 'INDUSTRIAL OS'}</span>
        </span>
      )}
    </span>
  )
}
