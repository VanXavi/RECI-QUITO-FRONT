import { useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { motion } from 'motion/react';
import {
  LocateFixed,
  Plus,
  Minus,
  Recycle,
  Clock,
  ArrowUpRight,
  Navigation,
} from 'lucide-react';
import type { CollectionPoint } from '../types/reciquito';

interface QuitoInteractiveMapProps {
  isDark: boolean;
  points: CollectionPoint[];
  selectedPoint: CollectionPoint;
  onSelectPoint: (point: CollectionPoint) => void;
  onRegisterAtPoint: (point: CollectionPoint) => void;
}

export function QuitoInteractiveMap({
  isDark,
  points,
  selectedPoint,
  onSelectPoint,
  onRegisterAtPoint,
}: QuitoInteractiveMapProps) {
  const [zoom, setZoom] = useState<number>(1.08);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  );
  const movedRef = useRef(false);

  const clampPan = (nx: number, ny: number, z: number) => {
    const limit = 130 * z;
    return {
      x: Math.max(-limit, Math.min(limit, nx)),
      y: Math.max(-limit, Math.min(limit, ny)),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    movedRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      movedRef.current = true;
    }
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.16 : -0.16;
    setZoom((z) => {
      const next = Math.max(0.85, Math.min(2.2, Number((z + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomStep = (delta: number) => {
    setZoom((z) => {
      const next = Math.max(0.85, Math.min(2.2, Number((z + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleCenterLocation = () => {
    const nearest = points[0]; // Punto Verde Yavirac (0.4 km)
    onSelectPoint(nearest);
    setZoom(1.15);
    setPan({ x: 8, y: -12 });
  };

  const handleClusterTap = () => {
    setZoom(1.55);
    setPan({ x: -30, y: 75 });
  };

  // Show green cluster circle in North Quito when zoomed out
  const showNorthCluster = zoom < 1.25;

  return (
    <div className="relative flex-1 flex flex-col min-h-[530px] rounded-3xl overflow-hidden border border-[#E2E8F0] dark:border-[#222825] shadow-sm dark:shadow-none">
      {/* Interactive Draggable / Zoomable Map Surface */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative flex-1 w-full h-full overflow-hidden touch-none select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${isDark ? 'bg-[#0C0E0D]' : 'bg-[#EEF2EF]'}`}
      >
        {/* Transformed Street Map Canvas */}
        <motion.div
          animate={{ x: pan.x, y: pan.y, scale: zoom }}
          transition={
            isDragging
              ? { duration: 0 }
              : { type: 'spring', stiffness: 280, damping: 28 }
          }
          className="absolute inset-0 origin-center"
        >
          {/* Real Quito Streets & Landmarks Vector Map */}
          <svg
            viewBox="0 0 400 560"
            className="w-full h-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Base Urban Blocks */}
            <rect
              width="400"
              height="560"
              fill={isDark ? '#0C0E0D' : '#EEF2EF'}
            />

            {/* Western Pichincha Foothills */}
            <path
              d="M0 0 L78 0 L64 110 L82 220 L58 340 L72 450 L50 560 L0 560 Z"
              fill={isDark ? '#121714' : '#DCE7DC'}
            />

            {/* Parque La Carolina */}
            <path
              d="M236 86 L296 80 L306 168 L244 172 Z"
              rx="10"
              fill={isDark ? '#15281C' : '#CBE6CC'}
            />
            {/* Parque El Ejido */}
            <rect
              x="198"
              y="222"
              width="48"
              height="32"
              rx="6"
              fill={isDark ? '#15281C' : '#CBE6CC'}
            />
            {/* Parque Itchimbía */}
            <ellipse
              cx="260"
              cy="305"
              rx="24"
              ry="16"
              fill={isDark ? '#15281C' : '#CBE6CC'}
            />

            {/* Secondary Street Grid */}
            <g
              stroke={isDark ? '#1A201D' : '#FFFFFF'}
              strokeWidth="2.5"
              opacity="0.85"
            >
              <line x1="80" y1="60" x2="380" y2="54" />
              <line x1="80" y1="145" x2="380" y2="140" />
              <line x1="75" y1="192" x2="380" y2="195" />
              <line x1="70" y1="265" x2="380" y2="262" />
              <line x1="65" y1="340" x2="365" y2="338" />
              <line x1="65" y1="408" x2="365" y2="412" />
              <line x1="60" y1="495" x2="375" y2="492" />
              <line x1="120" y1="20" x2="108" y2="540" />
              <line x1="165" y1="20" x2="152" y2="540" />
              <line x1="295" y1="20" x2="286" y2="540" />
              <line x1="340" y1="20" x2="332" y2="540" />
            </g>

            {/* Major Quito Avenues */}
            <g
              stroke={isDark ? '#232B27' : '#FFFFFF'}
              strokeWidth="6.5"
              strokeLinecap="round"
              fill="none"
            >
              {/* Av. Naciones Unidas */}
              <path d="M125 96 L365 86" />
              {/* Av. Amazonas */}
              <path d="M242 20 L236 270" />
              {/* Av. de los Shyris */}
              <path d="M304 20 L298 250" />
              {/* Av. 10 de Agosto (North-Center spine) */}
              <path d="M214 10 L196 310" />
              {/* Av. Patria */}
              <path d="M90 220 L355 218" />
              {/* Av. Mariscal Sucre (Occidental) */}
              <path d="M94 12 C84 170 112 310 88 550" />
              {/* Av. Maldonado / Centro Histórico - Sur */}
              <path d="M196 310 L185 550" />
              {/* Av. Teniente Hugo Ortiz */}
              <path d="M158 390 L150 550" />
              {/* Av. Ajaví (Solanda) */}
              <path d="M88 466 L345 462" />
            </g>

            {/* Avenue Center Hairlines (Amber/Slate subtle highway tint) */}
            <g
              stroke={isDark ? '#2E3833' : '#CBD5E1'}
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
            >
              <path d="M125 96 L365 86" />
              <path d="M214 10 L196 310" />
              <path d="M94 12 C84 170 112 310 88 550" />
              <path d="M88 466 L345 462" />
            </g>

            {/* Real Quito Street & Sector Labels */}
            <g
              fill={isDark ? '#94A3B8' : '#475569'}
              fontSize="9"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              <text x="236" y="79" textAnchor="middle">
                Av. Naciones Unidas
              </text>
              <text x="270" y="132" textAnchor="middle" fill={isDark ? '#4ADE80' : '#15803D'}>
                La Carolina
              </text>
              <text
                x="194"
                y="165"
                textAnchor="middle"
                transform="rotate(-86 194 165)"
              >
                Av. 10 de Agosto
              </text>
              <text x="260" y="213" textAnchor="middle">
                Av. Patria
              </text>
              <text x="148" y="294" textAnchor="middle">
                San Roque
              </text>
              <text x="206" y="348" textAnchor="middle">
                Yavirac · Centro
              </text>
              <text x="220" y="456" textAnchor="middle">
                Av. Ajaví · Solanda
              </text>
            </g>
          </svg>

          {/* User Current Location Blue Dot near Yavirac */}
          <div
            style={{ left: '49%', top: '61%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            <span className="block w-4 h-4 rounded-full bg-[#3B82F6] ring-[3px] ring-white shadow-md" />
          </div>

          {/* Cluster Circle in North Quito (when zoomed out) */}
          {showNorthCluster && (
            <button
              type="button"
              onClick={handleClusterTap}
              style={{ left: '58%', top: '28%' }}
              aria-label="Agrupación de 2 Puntos Verdes en La Carolina y Av. 10 de Agosto"
              className="absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer group"
            >
              <span className="w-10 h-10 rounded-full bg-[#22C55E] ring-[3px] ring-white dark:ring-[#0C0E0D] text-white shadow-lg dark:shadow-none flex items-center justify-center gap-0.5 font-mono text-[13px] font-bold group-hover:scale-105 transition-transform">
                <Recycle className="w-3.5 h-3.5" strokeWidth={2.4} />
                <span>2</span>
              </span>
            </button>
          )}

          {/* Individual Quito Punto Verde Pins */}
          {points.map((point) => {
            const isNorthGroup = point.id === 'cp-carolina' || point.id === 'cp-10agosto';
            if (showNorthCluster && isNorthGroup && selectedPoint.id !== point.id) {
              return null;
            }

            const isSelected = selectedPoint.id === point.id;

            return (
              <button
                key={point.id}
                type="button"
                onClick={() => {
                  if (!movedRef.current) onSelectPoint(point);
                }}
                style={{ left: `${point.coords.x}%`, top: `${point.coords.y}%` }}
                aria-label={point.name}
                className="absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex flex-col items-center justify-center cursor-pointer z-10"
              >
                <div className="relative flex items-center justify-center">
                  {/* Soft pulsing ring on highlighted orange pin */}
                  {isSelected && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.55, 1], opacity: [0.55, 0, 0.55] }}
                      transition={{
                        duration: 2.1,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute w-10 h-10 rounded-full bg-[#F97316]"
                    />
                  )}

                  <span
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center ring-[2.5px] ring-white dark:ring-[#0C0E0D] shadow-lg dark:shadow-none transition-transform ${
                      isSelected
                        ? 'bg-[#F97316] text-white scale-110'
                        : 'bg-[#22C55E] text-white hover:scale-105'
                    }`}
                  >
                    <Recycle className="w-4 h-4" strokeWidth={2.4} />
                  </span>
                </div>

                <span
                  className={`mt-0.5 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold whitespace-nowrap shadow-sm dark:shadow-none ${
                    isSelected
                      ? 'bg-[#F97316] text-white'
                      : 'bg-white/95 dark:bg-[#141816] dark:border dark:border-[#222825] text-slate-800 dark:text-zinc-200'
                  }`}
                >
                  {point.sector}
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* Top-Left Sector Title Overlay */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-xl bg-white/92 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] px-3 py-1.5 shadow-sm dark:shadow-none">
          <p className="font-display text-[12px] font-bold text-[#0F172A] dark:text-white">
            Mapa Quito · Puntos Verdes
          </p>
          <p className="text-[10.5px] text-slate-500 dark:text-zinc-400">
            Arrastra o haz zoom para explorar
          </p>
        </div>

        {/* Top-Right Floating Center Location + Zoom Controls */}
        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleCenterLocation}
            aria-label="Centrar en mi ubicación"
            title="Centrar en mi ubicación"
            className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] text-[#0F172A] dark:text-white shadow-md dark:shadow-none flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#1B201D] cursor-pointer transition-colors"
          >
            <LocateFixed className="w-4 h-4 text-[#F97316]" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(0.25)}
            aria-label="Acercar mapa"
            className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] text-[#0F172A] dark:text-white shadow-md dark:shadow-none flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#1B201D] cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(-0.25)}
            aria-label="Alejar mapa"
            className="w-10 h-10 rounded-xl bg-white/95 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] text-[#0F172A] dark:text-white shadow-md dark:shadow-none flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#1B201D] cursor-pointer transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Floating Bottom Station Detail Card */}
        <motion.div
          key={selectedPoint.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl bg-white/96 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] p-3.5 shadow-[0_12px_30px_rgba(15,23,42,0.16)] dark:shadow-none space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
                <h3 className="font-display text-[14px] font-bold text-[#0F172A] dark:text-white truncate">
                  {selectedPoint.name}
                </h3>
              </div>
              <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                {selectedPoint.address} ·{' '}
                <strong className="text-[#0F172A] dark:text-zinc-200">
                  {selectedPoint.distanceKm}
                </strong>
              </p>
            </div>

            <span className="font-mono text-[11.5px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums shrink-0">
              {100 - selectedPoint.capacityPercent}% libre
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-zinc-300">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{selectedPoint.hours}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{selectedPoint.materials.join(', ')}</span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => onRegisterAtPoint(selectedPoint)}
            className="w-full min-h-[42px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Registrar entrega aquí</span>
            <ArrowUpRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
