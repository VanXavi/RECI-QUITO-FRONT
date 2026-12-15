export function BrandBadgeLogo({ brandId }: { brandId: string }) {
  switch (brandId) {
    case 'rew-metro':
      // Metro de Quito official logo on clean white circular badge
      return (
        <div className="w-full h-full bg-white flex items-center justify-center p-1.5">
          <img
            src="/assets/aistudio/logo_metro_transparente_4c2a5a3c.png"
            alt="Logo Metro de Quito"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      );

    case 'rew-kfc':
      // KFC crisp red/white badge
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#E4002B" />
          <rect x="6" y="7" width="4.5" height="22" rx="1" fill="#FFFFFF" opacity="0.92" />
          <rect x="25.5" y="7" width="4.5" height="22" rx="1" fill="#FFFFFF" opacity="0.92" />
          <circle cx="18" cy="18" r="9.5" fill="#FFFFFF" />
          <text
            x="18"
            y="21"
            textAnchor="middle"
            fill="#E4002B"
            fontSize="8.5"
            fontWeight="900"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            KFC
          </text>
        </svg>
      );

    case 'rew-mcdonalds':
      // McDonald's iconic red background with golden yellow M arches
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#DA291C" />
          <path
            d="M8.5 25 C8.5 13 11.5 9.5 14 9.5 C16.2 9.5 17.6 13.5 18 19.5 C18.4 13.5 19.8 9.5 22 9.5 C24.5 9.5 27.5 13 27.5 25"
            stroke="#FFC72C"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );

    case 'rew-multicines':
      // Multicines official modern geometric M logo on clean white circular badge
      return (
        <div className="w-full h-full bg-white flex items-center justify-center p-1">
          <img
            src="/assets/aistudio/image_2eb79e1b.png"
            alt="Logo Multicines"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      );

    case 'rew-kobe':
      // Kobe Sushi & Rolls official logo inside clean white circular badge
      return (
        <div className="w-full h-full bg-white flex items-center justify-center p-1">
          <img
            src="/assets/aistudio/image_20092cad.png"
            alt="Logo Kobe Sushi & Rolls"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      );

    case 'rew-teleferiqo':
      // Stylized cable car ascending toward Pichincha on clean white circular badge
      return (
        <div className="w-full h-full bg-white flex items-center justify-center p-1">
          <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
            <circle cx="18" cy="18" r="18" fill="#FFFFFF" />
            <path d="M5 27 L14 14 L20 21 L26 11 L32 27 Z" fill="#E2E8F0" />
            <line x1="4" y1="15" x2="32" y2="7" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="18" y1="11" x2="18" y2="16" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="11.5" y="16" width="13" height="9.5" rx="2.5" fill="#E11D48" />
            <rect x="12.5" y="17" width="11" height="4.5" rx="1.2" fill="#FFFFFF" />
            <rect x="12.5" y="21.5" width="11" height="1.3" fill="#16A34A" />
          </svg>
        </div>
      );

    case 'rew-gelatomix':
      // GelatoMix official logo on clean white circular badge
      return (
        <div className="w-full h-full bg-white flex items-center justify-center p-1">
          <img
            src="/assets/aistudio/image_32695f8f.png"
            alt="Logo GelatoMix"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      );

    default:
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#16A34A" />
        </svg>
      );
  }
}
