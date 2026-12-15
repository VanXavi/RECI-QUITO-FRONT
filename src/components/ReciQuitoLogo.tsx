interface ReciQuitoLogoProps {
  size?: 'lg' | 'sm' | 'xs';
  isDark?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export function ReciQuitoLogo({
  size = 'lg',
  isDark = false,
  iconOnly = false,
  className = '',
}: ReciQuitoLogoProps) {
  const mountainColor = isDark ? '#FFFFFF' : '#1E293B';
  const sizeClass =
    size === 'lg'
      ? 'w-44 h-32'
      : size === 'sm'
        ? 'w-24 h-[72px]'
        : 'w-9 h-9';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center bg-transparent select-none ${className}`}
      aria-label="Logo RECI-QUÍTO"
    >
      {/* 100% Transparent Vector SVG: Pichincha peaks + Circular Green "Q" Arrows + Leaf + Orange Q Tail */}
      <svg
        viewBox="0 0 200 144"
        className={sizeClass}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rq-q-ring" x1="20%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="52%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="rq-q-tail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>

        {/* Volcán Pichincha estilizado: silueta geométrica de 3 cumbres con doble línea */}
        <path
          d="M48 53 L70 31 L80 39 L100 15 L120 39 L130 31 L152 53"
          stroke={mountainColor}
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 53 L67 43 L78 49 L100 27 L122 49 L133 43 L152 53"
          stroke={mountainColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
        />

        {/* Anillo circular de 3 flechas verdes formando la "Q" (centro 100, 94) */}
        {/* Flecha superior (izquierda-arriba hacia derecha-arriba) */}
        <path
          d="M67.1 82.0 A35 35 0 0 1 113.1 61.5 L115.4 55.9 L119.1 72.8 L106.4 78.3 L108.2 73.6 A22 22 0 0 0 79.3 86.5 Z"
          fill="url(#rq-q-ring)"
        />

        {/* Flecha derecha (baja por el costado derecho hacia abajo-izquierda) */}
        <path
          d="M128.3 73.4 A35 35 0 0 1 121.5 121.6 L125.2 126.3 L108.8 121.1 L110.5 107.4 L113.5 111.3 A22 22 0 0 0 117.8 81.1 Z"
          fill="url(#rq-q-ring)"
        />

        {/* Flecha inferior-izquierda (sube por el costado izquierdo) */}
        <path
          d="M103.7 128.8 A35 35 0 0 1 65.3 98.9 L59.4 99.7 L72.1 88.1 L83.2 96.4 L78.2 97.1 A22 22 0 0 0 102.3 115.9 Z"
          fill="url(#rq-q-ring)"
        />

        {/* Hoja verde brotando arriba a la derecha del anillo */}
        <path
          d="M126 75 C138 74 146 64 147 50 C134 53 126 62 126 75 Z"
          fill="#22C55E"
        />
        <path
          d="M127 74 C134 67 140 60 144 54"
          stroke="#14532D"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Cola diagonal de la letra "Q" en la parte inferior derecha (acento verde superior + trazo naranja #F97316) */}
        <path
          d="M99 109 C114 111 127 121 139 137 C127 132 117 124 103 114 Z"
          fill="#16A34A"
        />
        <path
          d="M99 109 C104 123 119 136 139 137 C127 129 116 119 99 109 Z"
          fill="url(#rq-q-tail)"
        />
      </svg>

      {/* Wordmark RECI-QUÍTO con hoja verde sobre la Í */}
      {!iconOnly && (
        <div
          className={`font-display font-extrabold tracking-tight leading-none flex items-baseline ${
            size === 'lg' ? 'text-[27px] -mt-1' : 'text-[14.5px] -mt-0.5'
          }`}
        >
          <span className="text-[#22C55E]">RECI-</span>
          <span className="text-[#F97316]">QU</span>
          <span className="relative inline-block text-[#F97316]">
            I
            <svg
              viewBox="0 0 16 14"
              className={`absolute left-1/2 -translate-x-1/4 pointer-events-none ${
                size === 'lg' ? '-top-2.5 w-3.5 h-3' : '-top-1.5 w-2 h-2'
              }`}
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12 C8 11 13 6 14 1 C8 2 3 6 2 12 Z"
                fill="#22C55E"
              />
            </svg>
          </span>
          <span className="text-[#F97316]">TO</span>
        </div>
      )}
    </div>
  );
}
