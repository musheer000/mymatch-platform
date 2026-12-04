/**
 * Subtle, atmospheric SVG micro-diagrams in the background layer:
 * - Two-member trust match-up
 * - Fashion & outfit pairing
 * - Taste & dining pairing
 * - Inspiring rhythm & energy alignment
 */
export default function AmbientMatchDiagrams() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none" aria-hidden="true">
      {/* 1. Top-Left: Two Members Match-Up Diagram */}
      <svg
        viewBox="0 0 260 120"
        className="absolute top-6 left-4 sm:top-10 sm:left-10 w-56 sm:w-64 opacity-[0.26]"
        fill="none"
      >
        <circle cx="48" cy="56" r="22" stroke="#D0ADFF" strokeWidth="1.3" strokeDasharray="3 3" />
        <circle cx="48" cy="50" r="6" stroke="#FFF7F3" strokeWidth="1.3" />
        <path d="M36 68c2.5-6 21.5-6 24 0" stroke="#FFF7F3" strokeWidth="1.3" />

        <path d="M74 56h112" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="130" cy="56" r="13" fill="#210D35" stroke="#8F2447" strokeWidth="1.3" />
        <path d="M130 61l-4.2-4a2.8 2.8 0 0 1 4.2-3.7 2.8 2.8 0 0 1 4.2 3.7L130 61z" stroke="#FFF7F3" strokeWidth="1.2" />

        <circle cx="212" cy="56" r="22" stroke="#D0ADFF" strokeWidth="1.3" strokeDasharray="3 3" />
        <circle cx="212" cy="50" r="6" stroke="#FFF7F3" strokeWidth="1.3" />
        <path d="M200 68c2.5-6 21.5-6 24 0" stroke="#FFF7F3" strokeWidth="1.3" />
        <text x="130" y="96" textAnchor="middle" fill="#D0ADFF" fontSize="9" letterSpacing="2.5" fontFamily="monospace">
          TWO-SOUL MATCH
        </text>
      </svg>

      {/* 2. Top-Right: Fashion Match Diagram */}
      <svg
        viewBox="0 0 220 130"
        className="hidden sm:block absolute top-10 right-6 lg:right-14 w-52 lg:w-60 opacity-[0.24]"
        fill="none"
      >
        <rect x="18" y="20" width="64" height="80" rx="12" stroke="#D0ADFF" strokeWidth="1.3" />
        <path d="M50 34a6 6 0 0 1 6 6c0 3-6 5-6 5l-16 12h32L50 45" stroke="#FFF7F3" strokeWidth="1.3" />
        <path d="M38 64h24M42 76h16" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="2 3" />

        <path d="M88 60h44" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="110" cy="60" r="4" fill="#2E8B6A" />

        <rect x="138" y="20" width="64" height="80" rx="12" stroke="#D0ADFF" strokeWidth="1.3" />
        <path d="M170 34a6 6 0 0 1 6 6c0 3-6 5-6 5l-16 12h32l-16-12" stroke="#FFF7F3" strokeWidth="1.3" />
        <path d="M158 64h24M162 76h16" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="2 3" />
        <text x="110" y="118" textAnchor="middle" fill="#D0ADFF" fontSize="9" letterSpacing="2.5" fontFamily="monospace">
          FASHION PAIR
        </text>
      </svg>

      {/* 3. Bottom-Left: Tastes Match-Up (Culture & Dining) */}
      <svg
        viewBox="0 0 240 120"
        className="hidden md:block absolute bottom-6 left-8 w-56 lg:w-64 opacity-[0.24]"
        fill="none"
      >
        <circle cx="52" cy="56" r="24" stroke="#2E8B6A" strokeWidth="1.3" />
        <path d="M40 52h22v8a11 11 0 0 1-22 0v-8zm22 2h4a4 4 0 0 1 0 8h-4" stroke="#FFF7F3" strokeWidth="1.3" />
        <path d="M84 56c22-18 50-18 72 0" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="120" cy="42" r="3" fill="#D0ADFF" />
        <circle cx="188" cy="56" r="24" stroke="#D0ADFF" strokeWidth="1.3" />
        <path d="M177 44v24m7-24v24m11-24c0 8-4 12-4 12v12" stroke="#FFF7F3" strokeWidth="1.3" />
        <text x="120" y="102" textAnchor="middle" fill="#D0ADFF" fontSize="9" letterSpacing="2.5" fontFamily="monospace">
          TASTES &amp; TABLE
        </text>
      </svg>

      {/* 4. Bottom-Right: Inspiring Match Constellation */}
      <svg
        viewBox="0 0 220 120"
        className="absolute bottom-6 right-4 sm:right-12 w-48 sm:w-56 opacity-[0.24]"
        fill="none"
      >
        <circle cx="44" cy="72" r="14" stroke="#D0ADFF" strokeWidth="1.3" />
        <circle cx="112" cy="30" r="18" stroke="#8F2447" strokeWidth="1.4" />
        <circle cx="178" cy="68" r="14" stroke="#2E8B6A" strokeWidth="1.3" />
        <path d="M56 64L96 39M128 39l38 22M58 72h106" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="3 4" />
        <path d="M112 22v16M104 30h16" stroke="#FFF7F3" strokeWidth="1.3" />
        <text x="112" y="104" textAnchor="middle" fill="#D0ADFF" fontSize="9" letterSpacing="2.5" fontFamily="monospace">
          INSPIRING ALIGNMENT
        </text>
      </svg>

      {/* 5. Center-Left Micro Orbit */}
      <svg
        viewBox="0 0 160 160"
        className="hidden xl:block absolute top-1/2 left-[42%] -translate-y-1/2 w-44 opacity-[0.18]"
        fill="none"
      >
        <circle cx="80" cy="80" r="62" stroke="#D0ADFF" strokeWidth="1.2" strokeDasharray="2 6" />
        <circle cx="80" cy="80" r="38" stroke="#8F2447" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="80" cy="18" r="3.5" fill="#FFF7F3" />
        <circle cx="118" cy="80" r="3" fill="#2E8B6A" />
      </svg>
    </div>
  );
}
