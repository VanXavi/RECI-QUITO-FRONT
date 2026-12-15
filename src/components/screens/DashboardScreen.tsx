import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  MapPin,
  Gift,
  User,
  LogOut,
  Plus,
  Droplets,
  Leaf,
  CheckCircle2,
  X,
  ChevronRight,
  Ticket,
  QrCode,
  ScanLine,
  History,
  Trees,
  Award,
  UserCog,
  Bell,
  Moon,
  Sun,
  ArrowLeft,
  ShieldCheck,
  Scale,
  Package,
} from 'lucide-react';
import { BrandBadgeLogo } from '../BrandBadges';
import { QuitoInteractiveMap } from '../QuitoInteractiveMap';
import { MetroTicketModal } from '../MetroTicketModal';
import { CouponDetailModal } from '../CouponDetailModal';
import {
  QR_TICKET_PRESETS,
  QUITO_COLLECTION_POINTS,
  QUITO_REWARDS,
  type CollectionPoint,
  type DashboardTab,
  type DeliveryRecord,
  type QrTicketBreakdownItem,
  type QuitoSector,
  type RedeemedRewardRecord,
  type RewardItem,
  type ScannedQrTicket,
  type UserProfile,
} from '../../types/reciquito';

interface DashboardScreenProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  user: UserProfile;
  deliveries: DeliveryRecord[];
  redeemedHistory: RedeemedRewardRecord[];
  onLogDelivery: (delivery: {
    material: string;
    amountLabel: string;
    stationName: string;
    sector: QuitoSector;
    points: number;
    kg: number;
    items?: QrTicketBreakdownItem[];
  }) => void;
  onRedeemReward: (reward: RewardItem, stationName?: string) => RedeemedRewardRecord | null;
  onMarkClaimUsed: (claimId: string) => void;
  onUpdateProfile: (payload: { fullName: string; email: string }) => void;
  onLogout: () => void;
}

type ProfileSubView = 'menu' | 'history' | 'impact' | 'claimed' | 'edit';

function DeliveryMaterialIcon({ material }: { material: string }) {
  const lower = material.toLowerCase();

  if (lower.includes('lata') || lower.includes('aluminio')) {
    return (
      <div className="w-9 h-9 rounded-full bg-sky-500/12 dark:bg-sky-400/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="7" y="5" width="10" height="14" rx="2" />
          <path d="M8 5l1-2h6l1 2" />
          <path d="M7 9.5h10" />
          <path d="M7 14.5h10" />
        </svg>
      </div>
    );
  }

  if (lower.includes('cartón') || lower.includes('carton') || lower.includes('papel')) {
    return (
      <div className="w-9 h-9 rounded-full bg-amber-500/15 dark:bg-amber-400/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
        <Package className="w-4 h-4" />
      </div>
    );
  }

  return (
    <div className="w-9 h-9 rounded-full bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 3h4v2.5l2 2V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7.5l2-2V3z" />
        <path d="M9.5 3h5" />
        <path d="M8 12h8" />
      </svg>
    </div>
  );
}

export function DashboardScreen({
  isDark,
  onToggleTheme,
  activeTab,
  onTabChange,
  user,
  deliveries,
  redeemedHistory,
  onLogDelivery,
  onRedeemReward,
  onMarkClaimUsed,
  onUpdateProfile,
  onLogout,
}: DashboardScreenProps) {
  const setActiveTab = onTabChange;
  const [deliverySheetOpen, setDeliverySheetOpen] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string>(
    QUITO_COLLECTION_POINTS[0].id,
  );
  const [isScanningQr, setIsScanningQr] = useState(false);
  const [scannedTicket, setScannedTicket] = useState<ScannedQrTicket | null>(null);
  const [scanCount, setScanCount] = useState(0);

  const [selectedMapPoint, setSelectedMapPoint] = useState<CollectionPoint>(
    QUITO_COLLECTION_POINTS[0],
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [metroModalOpen, setMetroModalOpen] = useState(false);
  const [metroModalInitialStep, setMetroModalInitialStep] = useState<'select' | 'qr'>('select');
  const [modalMetroClaimId, setModalMetroClaimId] = useState<string | null>(null);
  const [activeCouponClaimId, setActiveCouponClaimId] = useState<string | null>(null);

  // Profile interactive states
  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('menu');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [editName, setEditName] = useState(user.fullName);
  const [editEmail, setEditEmail] = useState(user.email);

  const selectedStation =
    QUITO_COLLECTION_POINTS.find((p) => p.id === selectedStationId) ??
    QUITO_COLLECTION_POINTS[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleOpenDeliverySheet = (stationId?: string) => {
    if (stationId) setSelectedStationId(stationId);
    setScannedTicket(null);
    setIsScanningQr(false);
    setDeliverySheetOpen(true);
  };

  const handleSimulateQrScan = () => {
    if (isScanningQr) return;
    setIsScanningQr(true);
    setScannedTicket(null);
    window.setTimeout(() => {
      const preset = QR_TICKET_PRESETS[scanCount % QR_TICKET_PRESETS.length];
      setScannedTicket(preset);
      setScanCount((c) => c + 1);
      setIsScanningQr(false);
    }, 520);
  };

  const handleConfirmDelivery = () => {
    if (!scannedTicket) return;
    onLogDelivery({
      material: scannedTicket.items.map((i) => i.material.split(' ')[0]).join(' · '),
      amountLabel: `${scannedTicket.totalKg.toFixed(1)} kg · Ticket ${scannedTicket.ticketId}`,
      stationName: selectedStation.name,
      sector: selectedStation.sector,
      points: scannedTicket.totalPoints,
      kg: scannedTicket.totalKg,
      items: scannedTicket.items,
    });
    setDeliverySheetOpen(false);
    setScannedTicket(null);
    showToast(`+${scannedTicket.totalPoints} PUNTOS acreditados en ${selectedStation.sector}`);
  };

  const handleMarkUsed = (claimId: string) => {
    onMarkClaimUsed(claimId);
    showToast('Cupón QR marcado como usado');
  };

  const chronologicalHistory = [...redeemedHistory].reverse();
  const metroClaimsChronological = chronologicalHistory.filter(
    (item) => item.rewardId === 'rew-metro',
  );
  const activeCouponClaim =
    redeemedHistory.find((item) => item.id === activeCouponClaimId) ?? null;
  const couponClaimsChronological = activeCouponClaim
    ? chronologicalHistory.filter((item) => item.rewardId === activeCouponClaim.rewardId)
    : [];

  // Real Quito environmental impact calculations synchronized across Home & Profile
  const petCount = Math.round((user.petKg * 1000) / 25);
  const aluCount = Math.round((user.aluminumKg * 1000) / 14);
  const containersOut = petCount + aluCount;
  const co2Avoided = Number(
    (user.petKg * 1.65 + user.aluminumKg * 8.5 + user.cardboardKg * 0.95).toFixed(1),
  );
  const totalMaterialKg = Math.max(0.1, user.petKg + user.aluminumKg + user.cardboardKg);
  const petPct = Math.round((user.petKg / totalMaterialKg) * 100);
  const aluPct = Math.round((user.aluminumKg / totalMaterialKg) * 100);
  const cardboardPct = Math.max(0, 100 - petPct - aluPct);

  const handleOpenMetroSelect = () => {
    const metroReward = QUITO_REWARDS.find((r) => r.id === 'rew-metro') ?? QUITO_REWARDS[0];
    if (user.ecoPoints < metroReward.cost) {
      const missing = metroReward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      return;
    }
    setModalMetroClaimId(null);
    setMetroModalInitialStep('select');
    setMetroModalOpen(true);
  };

  const handleViewMetroQr = (claimId?: string) => {
    const fallbackActive =
      metroClaimsChronological.find((t) => t.status === 'active') ??
      metroClaimsChronological[metroClaimsChronological.length - 1];
    const targetId = claimId ?? fallbackActive?.id ?? null;
    setModalMetroClaimId(targetId);
    setMetroModalInitialStep('qr');
    setMetroModalOpen(true);
  };

  const handleGenerateMetroQr = (station: string) => {
    const metroReward = QUITO_REWARDS.find((r) => r.id === 'rew-metro') ?? QUITO_REWARDS[0];
    const claim = onRedeemReward(metroReward, station);
    if (!claim) {
      const missing = metroReward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      setMetroModalOpen(false);
      return;
    }
    setModalMetroClaimId(claim.id);
    showToast(`Boleto QR generado para Estación ${station}`);
  };

  const handleRedeem = (reward: RewardItem, isRepeat = false) => {
    if (reward.id === 'rew-metro') {
      handleOpenMetroSelect();
      return;
    }
    const claim = onRedeemReward(reward);
    if (!claim) {
      const missing = reward.cost - user.ecoPoints;
      showToast(`Te faltan ${missing.toLocaleString('es-EC')} puntos para este canje`);
      return;
    }
    setActiveCouponClaimId(claim.id);
    showToast(isRepeat ? 'Nuevo cupón QR generado' : '¡Canje exitoso! Código QR generado');
  };

  const handleSaveProfileEdit = () => {
    if (editName.trim().length < 2 || !editEmail.includes('@')) {
      showToast('Verifica tu nombre y correo electrónico');
      return;
    }
    onUpdateProfile({ fullName: editName.trim(), email: editEmail.trim() });
    setProfileSubView('menu');
    showToast('Perfil actualizado correctamente');
  };

  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex-1 flex flex-col bg-white dark:bg-[#0C0E0D] text-[#0F172A] dark:text-white overflow-hidden transition-colors duration-200"
    >
      {/* Top radial green ambient glow (Light Mode only on non-home tabs) */}
      {!isDark && activeTab !== 'home' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[360px] h-[220px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, transparent 72%)',
          }}
        />
      )}

      {/* Standard Top Greeting Header for Map & Rewards (Home uses full-bleed 260px Hero; Profile hides it) */}
      {(activeTab === 'map' || activeTab === 'rewards') && (
        <header className="relative z-10 shrink-0 px-5 pt-2 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/aistudio/image_c0e538a7.png"
              alt={`Logo DS · ${user.name}`}
              className="w-9 h-9 rounded-full object-contain bg-white p-0.5 border border-[#E2E8F0] dark:border-[#262D2A] shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-display text-[17px] font-bold text-[#0F172A] dark:text-white truncate">
                ¡Hola, {user.name}!
              </h1>
              <p className="text-[12px] text-slate-500 dark:text-zinc-400 truncate">
                Sector {user.sector} · Quito
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Cerrar Sesión"
            className="min-h-[38px] px-3 rounded-xl bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border border-[#E2E8F0] dark:border-[#262D2A] text-[12px] font-semibold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Cerrar Sesión</span>
          </button>
        </header>
      )}

      {/* Inline Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="absolute top-14 left-4 right-4 z-50 rounded-2xl bg-[#0F172A] dark:bg-[#141816] border border-[#22C55E]/40 dark:border-[#222825] px-3.5 py-2.5 shadow-xl dark:shadow-none flex items-center gap-2.5 text-[12.5px] font-medium text-white dark:text-emerald-100"
          >
            <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Tab Content */}
      <div
        className={`relative z-10 flex-1 min-h-0 overflow-y-auto phone-scroll pb-24 ${
          activeTab === 'home' ? 'px-0' : 'px-5'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Full-Bleed Vivid Panoramic Quito Hero Header (Day/Night smooth crossfade, 260px height from notch) */}
              <header className="relative h-[260px] w-full overflow-hidden">
                <img
                  src="/assets/aistudio/image_40a00b29.png"
                  alt="Quito de día con El Panecillo y volcán nevado"
                  className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-[60%_center] transition-opacity duration-500 ease-in-out ${
                    isDark ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <img
                  src="/assets/aistudio/image_db8391a4.png"
                  alt="Quito de noche con El Panecillo iluminado"
                  className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-[60%_center] transition-opacity duration-500 ease-in-out ${
                    isDark ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {/* Soft top-only gradient for crisp white text legibility without dulling the landscape */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 via-black/20 to-transparent"
                />

                {/* Top Header Row below Dynamic Island */}
                <div className="relative z-10 px-5 pt-12 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/assets/aistudio/image_c0e538a7.png"
                      alt={`Logo DS · ${user.name}`}
                      className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-md shrink-0"
                    />
                    <div className="min-w-0">
                      <h1 className="font-display text-[17px] font-bold text-white truncate [text-shadow:0_1px_4px_rgba(0,0,0,0.7)]">
                        ¡Hola, {user.name}!
                      </h1>
                      <p className="text-[12px] font-medium text-white/95 truncate [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
                        Sector {user.sector} · Quito
                      </p>
                    </div>
                  </div>
                </div>
              </header>

              {/* Overlapping Body Content (-mt-8 mounts green card ~32px over the bottom edge of the photo) */}
              <div className="relative z-20 -mt-8 px-5 space-y-3.5">
                {/* Featured Emerald Green Card (Compact) with Topographic Waves & Slim Translucent Mini-Boxes */}
                <div className="relative rounded-3xl px-4 py-3.5 overflow-hidden bg-gradient-to-br from-[#22C55E] via-[#16A34A] to-[#0E7438] dark:from-[#1E8A48] dark:via-[#17703A] dark:to-[#0F532A] border border-emerald-400/25 text-white shadow-[0_16px_34px_-10px_rgba(22,163,74,0.38)] dark:shadow-none">
                {/* Subtle Topographic Contour Waves */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 340 150"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.16]"
                >
                  <path
                    d="M-20 120 C 50 92, 115 138, 195 106 C 260 80, 305 96, 360 70"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M-20 96 C 60 66, 125 114, 210 80 C 270 56, 315 72, 360 44"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M-20 70 C 65 40, 138 88, 222 54 C 282 32, 322 46, 360 20"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M150 -10 C 190 22, 255 18, 315 -10"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.1"
                  />
                </svg>

                <div className="relative flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold tracking-wide text-emerald-50/90">
                      Balance disponible
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-mono text-[31px] leading-none font-bold tracking-tight text-white tabular-nums">
                        {user.ecoPoints.toLocaleString('es-EC')}
                      </span>
                      <span className="font-display text-[12.5px] font-extrabold text-emerald-50 tracking-wide">
                        PUNTOS
                      </span>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-white/20 border border-white/25 backdrop-blur-xs flex items-center justify-center text-white shrink-0">
                    <Leaf className="w-4.5 h-4.5 drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]" />
                  </div>
                </div>

                {/* Two Slim Translucent Stat Mini-Boxes */}
                <div className="relative mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/14 border border-white/18 px-2.5 py-1.5 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-emerald-50 shrink-0" />
                    <span className="text-[10.5px] font-semibold text-white leading-tight tabular-nums">
                      {user.recycledKg.toFixed(1)} kg recuperados
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/14 border border-white/18 px-2.5 py-1.5 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-emerald-50 shrink-0" />
                    <span className="text-[10.5px] font-semibold text-white leading-tight tabular-nums">
                      {containersOut.toLocaleString('es-EC')} envases fuera de desagües
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions (compact symmetric height & size) */}
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleOpenDeliverySheet()}
                  className="min-h-[54px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white px-3 py-2 flex items-center justify-between gap-1.5 font-display font-bold shadow-[0_10px_22px_-6px_rgba(249,115,22,0.42)] dark:shadow-none cursor-pointer transition-colors overflow-hidden"
                >
                  <span className="flex items-start gap-1 text-left leading-[1.15] text-[12px]">
                    <Plus className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={2.8} />
                    <span>
                      Registrar
                      <br />
                      Entrega
                    </span>
                  </span>
                  <svg
                    viewBox="0 0 38 34"
                    className="w-9 h-8 shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Recycling chute/container */}
                    <path
                      d="M4 18h20l-2 12H6L4 18z"
                      fill="rgba(255,255,255,0.22)"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <path d="M2.5 18h23" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
                    {/* PET Bottle entering */}
                    <g transform="translate(8 3) rotate(-14)">
                      <rect
                        x="1"
                        y="3.5"
                        width="5.5"
                        height="10.5"
                        rx="1.8"
                        fill="rgba(255,255,255,0.92)"
                      />
                      <rect x="2.4" y="1.3" width="2.7" height="2.2" rx="0.6" fill="#FFFFFF" />
                    </g>
                    {/* Aluminum Can entering */}
                    <g transform="translate(17 5) rotate(12)">
                      <rect
                        x="0.5"
                        y="2"
                        width="5.5"
                        height="9.5"
                        rx="1.4"
                        fill="rgba(255,255,255,0.85)"
                      />
                      <path
                        d="M1 4.8h4.5"
                        stroke="#F97316"
                        strokeWidth="1.1"
                        strokeLinecap="round"
                      />
                    </g>
                    {/* Small white arrow bottom-right */}
                    <path
                      d="M28 24l4.5 4.5M32.5 28.5V25M32.5 28.5H29"
                      stroke="#FFFFFF"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActiveTab('rewards')}
                  className="min-h-[54px] rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0]/80 dark:bg-[#132A1C] dark:hover:bg-[#183624] border border-[#86EFAC] dark:border-[#22C55E]/35 text-[#15803D] dark:text-[#86EFAC] px-3 py-2 flex items-center justify-between gap-1.5 font-display font-bold shadow-[0_6px_16px_-6px_rgba(22,163,74,0.16)] dark:shadow-none cursor-pointer transition-colors overflow-hidden"
                >
                  <span className="text-left leading-[1.15] text-[13px] pl-0.5 text-[#166534] dark:text-[#86EFAC]">
                    Canjear
                  </span>
                  <svg
                    viewBox="0 0 38 34"
                    className="w-9 h-8 shrink-0 text-[#15803D] dark:text-[#4ADE80]"
                    fill="none"
                    aria-hidden="true"
                  >
                    {/* Sparkles */}
                    <path
                      d="M7 5l.8 2 .8-2L10.5 4.2 8.6 3.4 7.8 1.5 7 3.4 5.1 4.2 7 5z"
                      fill="currentColor"
                      opacity="0.85"
                    />
                    <circle cx="24" cy="5.5" r="1.2" fill="currentColor" opacity="0.8" />
                    {/* Prize Gift Box */}
                    <rect
                      x="5"
                      y="13"
                      width="19"
                      height="15"
                      rx="2.5"
                      fill="currentColor"
                      fillOpacity="0.16"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    {/* Gift Lid */}
                    <rect
                      x="3.5"
                      y="9.5"
                      width="22"
                      height="4.5"
                      rx="1.5"
                      fill="currentColor"
                      fillOpacity="0.26"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    {/* Vertical Ribbon */}
                    <rect x="13" y="9.5" width="3" height="18.5" fill="currentColor" />
                    {/* Bow Loops */}
                    <path
                      d="M14.5 9.5C12.5 6.5 9 6.8 9.2 9.2c.2 1.2 2.2 1 5.3.3z"
                      fill="currentColor"
                    />
                    <path
                      d="M14.5 9.5C16.5 6.5 20 6.8 19.8 9.2c-.2 1.2-2.2 1-5.3.3z"
                      fill="currentColor"
                    />
                    {/* Small arrow bottom-right */}
                    <path
                      d="M28 24l4.5 4.5M32.5 28.5V25M32.5 28.5H29"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.button>
              </div>

              {/* Quito Rainy Season Flood Alert Tip */}
              <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
                  <Droplets className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#0F172A] dark:text-white">
                    Prevención de lluvias en Quito
                  </p>
                  <p className="mt-0.5 text-[12px] leading-[1.45] text-slate-600 dark:text-zinc-400">
                    Cada botella PET entregada en máquinas RECI-QUITO evita taponamientos en
                    alcantarillas de quebradas y laderas.
                  </p>
                </div>
              </div>

              {/* Recent Deliveries */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="font-display text-[14px] font-bold text-[#0F172A] dark:text-white">
                    Entregas recientes
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('map')}
                    className="text-[12px] font-semibold text-[#16A34A] dark:text-[#22C55E] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Ver puntos</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-[#E2E8F0] dark:divide-[#222825] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] overflow-hidden">
                  {deliveries.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <DeliveryMaterialIcon material={item.material} />
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                            {item.material}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                            {item.stationName} · {item.dateLabel}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-[13px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums">
                          +{item.points} pts
                        </span>
                        <p className="text-[11px] text-slate-400 dark:text-zinc-500 tabular-nums">
                          {item.amountLabel.split('·')[0].trim()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div
              key="tab-map"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col pt-1 h-full"
            >
              <QuitoInteractiveMap
                isDark={isDark}
                points={QUITO_COLLECTION_POINTS}
                selectedPoint={selectedMapPoint}
                onSelectPoint={setSelectedMapPoint}
                onRegisterAtPoint={(point) => handleOpenDeliverySheet(point.id)}
              />
            </motion.div>
          )}

          {activeTab === 'rewards' && (
            <motion.div
              key="tab-rewards"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 pt-1"
            >
              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="font-display text-[16px] font-bold text-[#0F172A] dark:text-white">
                    Recompensas
                  </h2>
                  <p className="text-[12px] text-slate-500 dark:text-zinc-400">
                    Canjea tus puntos en aliados de Quito.
                  </p>
                </div>
                <span className="font-mono text-[13px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums">
                  {user.ecoPoints.toLocaleString('es-EC')} puntos
                </span>
              </div>

              {/* Horizontal Featured Carousel (Deuna-style visual promo cards) */}
              <div>
                <p className="text-[12px] font-bold text-slate-700 dark:text-zinc-300 mb-2">
                  Combos y pases destacados
                </p>
                <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory phone-scroll">
                  {QUITO_REWARDS.map((reward) => {
                    const canAfford = user.ecoPoints >= reward.cost;
                    const claimsForReward = redeemedHistory.filter(
                      (item) => item.rewardId === reward.id,
                    );
                    const activeClaims = claimsForReward.filter((item) => item.status === 'active');
                    const primaryClaim = activeClaims[0] ?? claimsForReward[0] ?? null;
                    const activeCount = activeClaims.length;
                    const isUsed = Boolean(primaryClaim) && activeCount === 0;
                    const statusLabel =
                      activeCount > 1
                        ? `${activeCount} Activos`
                        : activeCount === 1
                          ? 'Activo'
                          : 'Usado';
                    const isContain = reward.imageFit === 'contain';
                    return (
                      <div
                        key={`feat-${reward.id}`}
                        className="snap-start shrink-0 w-[238px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] overflow-hidden shadow-[0_6px_18px_rgba(15,23,42,0.06)] dark:shadow-none flex flex-col"
                      >
                        {/* Top Photo + Overlaid Circular Brand Badge */}
                        <div
                          className={`relative h-36 ${
                            reward.imageBgClass ??
                            (isContain
                              ? 'bg-white p-2'
                              : 'bg-slate-100 dark:bg-[#0F1211]')
                          }`}
                        >
                          <img
                            src={reward.imageUrl}
                            alt={reward.title}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              isContain ? 'object-contain' : 'object-cover'
                            }`}
                          />
                          {reward.discountBadge && (
                            <span className="absolute top-1.5 left-2 z-10 rounded-md bg-[#0F172A]/90 dark:bg-[#141816]/95 text-white border border-white/25 dark:border-[#262D2A] px-2 py-0.5 text-[8.5px] font-extrabold tracking-wide uppercase shadow-sm dark:shadow-none">
                              {reward.discountBadge}
                            </span>
                          )}
                          {!isContain && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                          )}
                          {reward.id !== 'rew-kobe' && (
                            <div
                              className="absolute -bottom-4 left-3 w-10 h-10 rounded-full ring-[3px] ring-white dark:ring-[#141816] border border-slate-200/80 dark:border-[#222825] overflow-hidden shadow-md dark:shadow-none bg-white"
                              title={reward.partner}
                            >
                              <BrandBadgeLogo brandId={reward.id} />
                            </div>
                          )}
                        </div>

                        <div className="pt-5 px-3.5 pb-3.5 flex-1 flex flex-col justify-between gap-2.5">
                          <div>
                            <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 truncate">
                              {reward.partner}
                            </p>
                            <h3 className="font-display text-[13.5px] font-bold text-[#0F172A] dark:text-white leading-snug line-clamp-2 mt-0.5">
                              {reward.title}
                            </h3>
                            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                              <span className="text-[11.5px] text-slate-400 dark:text-zinc-500 line-through">
                                {reward.originalPrice}
                              </span>
                              <span className="text-[12.5px] font-extrabold text-[#F97316]">
                                {reward.promoText}
                              </span>
                            </div>
                          </div>

                          {primaryClaim ? (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    isUsed
                                      ? 'bg-slate-200/80 dark:bg-[#1C211E] text-slate-500 dark:text-zinc-400'
                                      : 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]'
                                  }`}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  reward.id === 'rew-metro'
                                    ? handleViewMetroQr(primaryClaim.id)
                                    : setActiveCouponClaimId(primaryClaim.id)
                                }
                                className="w-full min-h-[36px] rounded-full bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] text-white px-3 py-1.5 flex items-center justify-center gap-1.5 font-display font-bold text-[12px] cursor-pointer transition-colors"
                              >
                                <QrCode className="w-3.5 h-3.5 shrink-0" />
                                <span>Ver QR</span>
                              </motion.button>

                              <button
                                type="button"
                                onClick={() => handleRedeem(reward, true)}
                                className={`w-full min-h-[30px] rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors tabular-nums ${
                                  canAfford
                                    ? 'bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border-[#E2E8F0] dark:border-[#262D2A] text-slate-700 dark:text-zinc-200'
                                    : 'bg-slate-50 dark:bg-[#141816] border-[#E2E8F0] dark:border-[#222825] text-slate-400 dark:text-zinc-500'
                                }`}
                              >
                                Canjear otro ({reward.cost} pts)
                              </button>
                            </div>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => handleRedeem(reward)}
                              className={`w-full min-h-[38px] rounded-full px-3 py-1.5 font-display font-bold text-[12px] flex items-center justify-center gap-1 cursor-pointer transition-colors tabular-nums ${
                                canAfford
                                  ? 'bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] text-white'
                                  : 'bg-slate-100 dark:bg-[#151917] dark:border dark:border-[#262D2A] text-slate-500 dark:text-zinc-400'
                              }`}
                            >
                              <span>Canjear · {reward.cost} pts</span>
                            </motion.button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2-Column Visual Grid of All Allied Rewards */}
              <div>
                <p className="text-[12px] font-bold text-slate-700 dark:text-zinc-300 mb-2">
                  Todas las marcas aliadas
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {QUITO_REWARDS.map((reward) => {
                    const canAfford = user.ecoPoints >= reward.cost;
                    const claimsForReward = redeemedHistory.filter(
                      (item) => item.rewardId === reward.id,
                    );
                    const activeClaims = claimsForReward.filter((item) => item.status === 'active');
                    const primaryClaim = activeClaims[0] ?? claimsForReward[0] ?? null;
                    const activeCount = activeClaims.length;
                    const isUsed = Boolean(primaryClaim) && activeCount === 0;
                    const statusLabel =
                      activeCount > 1
                        ? `${activeCount} Activos`
                        : activeCount === 1
                          ? 'Activo'
                          : 'Usado';
                    const isContain = reward.imageFit === 'contain';
                    return (
                      <div
                        key={`grid-${reward.id}`}
                        className="rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] overflow-hidden shadow-[0_4px_14px_rgba(15,23,42,0.05)] dark:shadow-none flex flex-col"
                      >
                        <div
                          className={`relative h-32 ${
                            reward.imageBgClass ??
                            (isContain
                              ? 'bg-white p-1.5'
                              : 'bg-slate-100 dark:bg-[#0F1211]')
                          }`}
                        >
                          <img
                            src={reward.imageUrl}
                            alt={reward.title}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              isContain ? 'object-contain' : 'object-cover'
                            }`}
                          />
                          {reward.discountBadge && (
                            <span className="absolute top-1.5 left-1.5 z-10 rounded bg-[#0F172A]/90 dark:bg-[#141816]/95 text-white border border-white/25 dark:border-[#262D2A] px-1.5 py-0.5 text-[7.5px] font-extrabold tracking-wide uppercase">
                              {reward.discountBadge}
                            </span>
                          )}
                          {reward.id !== 'rew-kobe' && (
                            <div
                              className="absolute -bottom-3.5 left-2.5 w-9 h-9 rounded-full ring-[2.5px] ring-white dark:ring-[#141816] border border-slate-200/80 dark:border-[#222825] overflow-hidden shadow dark:shadow-none bg-white"
                              title={reward.partner}
                            >
                              <BrandBadgeLogo brandId={reward.id} />
                            </div>
                          )}
                        </div>

                        <div className="pt-4 px-2.5 pb-3 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <p className="text-[10.5px] font-medium text-slate-500 dark:text-zinc-400 truncate">
                              {reward.partner}
                            </p>
                            <h3 className="font-display text-[12px] font-bold text-[#0F172A] dark:text-white leading-tight line-clamp-2 mt-0.5">
                              {reward.title}
                            </h3>
                            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums flex-wrap">
                              <span className="text-[10.5px] text-slate-400 dark:text-zinc-500 line-through">
                                {reward.originalPrice}
                              </span>
                              <span className="text-[11px] font-extrabold text-[#F97316]">
                                {reward.promoPrice}
                              </span>
                            </div>
                          </div>

                          {primaryClaim ? (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                                    isUsed
                                      ? 'bg-slate-200/80 dark:bg-[#1C211E] text-slate-500 dark:text-zinc-400'
                                      : 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]'
                                  }`}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  reward.id === 'rew-metro'
                                    ? handleViewMetroQr(primaryClaim.id)
                                    : setActiveCouponClaimId(primaryClaim.id)
                                }
                                className="w-full min-h-[34px] rounded-full bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] text-white px-2.5 py-1.5 flex items-center justify-center gap-1.5 font-display font-bold text-[11px] cursor-pointer transition-colors"
                              >
                                <QrCode className="w-3.5 h-3.5 shrink-0" />
                                <span>Ver QR</span>
                              </motion.button>

                              <button
                                type="button"
                                onClick={() => handleRedeem(reward, true)}
                                className={`w-full min-h-[28px] rounded-full border px-2 py-1 text-[10px] font-semibold cursor-pointer transition-colors tabular-nums whitespace-nowrap ${
                                  canAfford
                                    ? 'bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border-[#E2E8F0] dark:border-[#262D2A] text-slate-700 dark:text-zinc-200'
                                    : 'bg-slate-50 dark:bg-[#141816] border-[#E2E8F0] dark:border-[#222825] text-slate-400 dark:text-zinc-500'
                                }`}
                              >
                                Canjear otro ({reward.cost} pts)
                              </button>
                            </div>
                          ) : (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => handleRedeem(reward)}
                              className={`w-full min-h-[36px] rounded-full px-2 py-1 font-display font-bold text-[11px] cursor-pointer transition-colors tabular-nums whitespace-nowrap ${
                                canAfford
                                  ? 'bg-[#22C55E] dark:bg-[#19733C] hover:bg-[#16A34A] dark:hover:bg-[#1E8245] text-white'
                                  : 'bg-slate-100 dark:bg-[#151917] dark:border dark:border-[#262D2A] text-slate-500 dark:text-zinc-400'
                              }`}
                            >
                              Canjear · {reward.cost} pts
                            </motion.button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div
              key="tab-profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-3.5 pt-2"
            >
              {profileSubView === 'menu' ? (
                <>
                  <h1 className="font-display text-[19px] font-extrabold text-[#0F172A] dark:text-white tracking-tight px-0.5">
                    Mi Perfil
                  </h1>

                  {/* Top User Card */}
                  <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4 flex items-center gap-3.5">
                    <img
                      src="/assets/aistudio/image_c0e538a7.png"
                      alt={`Logo DS · ${user.fullName}`}
                      className="w-12 h-12 rounded-full object-contain bg-white p-0.5 border border-[#E2E8F0] dark:border-[#262D2A] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[15.5px] font-bold text-[#0F172A] dark:text-white truncate">
                        {user.fullName}
                      </h2>
                      <p className="text-[12px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Clean Settings List */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setProfileSubView('history')}
                      className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F4F7F5] dark:hover:bg-[#1B201D] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#22C55E]/12 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
                          <History className="w-4 h-4" />
                        </div>
                        <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                          Historial de Reciclaje
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setProfileSubView('impact')}
                      className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F4F7F5] dark:hover:bg-[#1B201D] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#22C55E]/12 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
                          <Trees className="w-4 h-4" />
                        </div>
                        <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                          Mi Impacto Ambiental
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setProfileSubView('claimed')}
                      className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F4F7F5] dark:hover:bg-[#1B201D] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#F97316]/12 text-[#F97316] flex items-center justify-center shrink-0">
                          <Award className="w-4 h-4" />
                        </div>
                        <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                          Recompensas Reclamadas
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditName(user.fullName);
                        setEditEmail(user.email);
                        setProfileSubView('edit');
                      }}
                      className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F4F7F5] dark:hover:bg-[#1B201D] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1C211E] text-slate-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                          <UserCog className="w-4 h-4" />
                        </div>
                        <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                          Editar Perfil
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    {/* Alert Notifications Toggle */}
                    <div className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1C211E] text-slate-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                          <Bell className="w-4 h-4" />
                        </div>
                        <span className="text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                          Notificaciones de Alerta
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={alertsEnabled}
                        aria-label="Notificaciones de Alerta"
                        onClick={() => {
                          setAlertsEnabled((v) => !v);
                          showToast(
                            !alertsEnabled
                              ? 'Alertas de lluvias y puntos activadas'
                              : 'Alertas silenciadas',
                          );
                        }}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                          alertsEnabled ? 'bg-[#22C55E]' : 'bg-slate-300 dark:bg-zinc-700'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow dark:shadow-none transition-transform ${
                            alertsEnabled ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Dark / Light Theme Functional Toggle */}
                    <div className="w-full min-h-[54px] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#22C55E]/12 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
                          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[13.5px] font-semibold text-[#0F172A] dark:text-white truncate">
                            Tema Oscuro / Claro
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-zinc-400">
                            {isDark ? 'Modo Oscuro activo' : 'Modo Claro activo'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isDark}
                        aria-label="Cambiar entre Tema Oscuro y Claro"
                        onClick={onToggleTheme}
                        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                          isDark ? 'bg-[#22C55E]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow dark:shadow-none transition-transform ${
                            isDark ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Orange-bordered Logout Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={onLogout}
                    className="w-full min-h-[48px] mt-1 rounded-2xl border-[1.5px] border-[#F97316] bg-transparent dark:bg-[#151917] hover:bg-[#F97316]/8 dark:hover:bg-[#1B201D] text-[#F97316] font-display font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar Sesión</span>
                  </motion.button>
                </>
              ) : (
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setProfileSubView('menu')}
                    className="min-h-[40px] flex items-center gap-1.5 text-[13px] font-bold text-[#16A34A] dark:text-[#22C55E] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Volver a Perfil</span>
                  </button>

                  {profileSubView === 'history' && (
                    <div className="space-y-2.5">
                      <h3 className="font-display text-[16px] font-bold">
                        Historial de Reciclaje
                      </h3>
                      <div className="divide-y divide-[#E2E8F0] dark:divide-[#222825] rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825]">
                        {deliveries.map((d) => (
                          <div key={d.id} className="p-3.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold truncate">{d.material}</p>
                              <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                                {d.stationName} · {d.dateLabel}
                              </p>
                            </div>
                            <span className="font-mono text-[12.5px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums shrink-0">
                              +{d.points} pts
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {profileSubView === 'impact' && (
                    <div className="space-y-3">
                      <h3 className="font-display text-[16px] font-bold">
                        Mi Impacto Ambiental
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4">
                          <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                            Residuos interceptados
                          </p>
                          <p className="mt-1 font-mono text-[21px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums">
                            {user.recycledKg.toFixed(1)} kg
                          </p>
                        </div>
                        <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4">
                          <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                            Envases fuera de desagües
                          </p>
                          <p className="mt-1 font-mono text-[20px] font-bold text-[#0F172A] dark:text-white tabular-nums">
                            ~{containersOut.toLocaleString('es-EC')} unid.
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400 dark:text-zinc-500 tabular-nums">
                            ~{petCount} PET + ~{aluCount} latas
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4">
                        <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                          CO₂ evitado estimado
                        </p>
                        <p className="mt-1 font-mono text-[22px] font-bold text-[#F97316] tabular-nums">
                          {co2Avoided.toFixed(1)} kg CO₂
                        </p>
                      </div>

                      {/* Minimalist Breakdown Card: Materiales desviados de desagües */}
                      <div className="rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                            Materiales desviados de desagües
                          </h4>
                          <span className="font-mono text-[11.5px] font-bold text-[#16A34A] dark:text-[#22C55E] tabular-nums">
                            {user.recycledKg.toFixed(1)} kg
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          <div>
                            <div className="flex items-center justify-between text-[12px] mb-1 tabular-nums">
                              <span className="font-medium text-[#0F172A] dark:text-zinc-200">
                                Botellas PET
                              </span>
                              <span className="font-mono text-slate-600 dark:text-zinc-300 font-semibold">
                                {user.petKg.toFixed(1)} kg ({petPct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#0F1211] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E] transition-all duration-300"
                                style={{ width: `${petPct}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[12px] mb-1 tabular-nums">
                              <span className="font-medium text-[#0F172A] dark:text-zinc-200">
                                Latas de Aluminio
                              </span>
                              <span className="font-mono text-slate-600 dark:text-zinc-300 font-semibold">
                                {user.aluminumKg.toFixed(1)} kg ({aluPct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#0F1211] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#F97316] transition-all duration-300"
                                style={{ width: `${aluPct}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[12px] mb-1 tabular-nums">
                              <span className="font-medium text-[#0F172A] dark:text-zinc-200">
                                Cartón y Papel
                              </span>
                              <span className="font-mono text-slate-600 dark:text-zinc-300 font-semibold">
                                {user.cardboardKg.toFixed(1)} kg ({cardboardPct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#0F1211] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-slate-500 dark:bg-zinc-400 transition-all duration-300"
                                style={{ width: `${cardboardPct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quito Flood Prevention Info Card */}
                      <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-3.5 flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E] flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#0F172A] dark:text-white">
                            Prevención de inundaciones en Quito
                          </p>
                          <p className="mt-0.5 text-[11.5px] leading-[1.45] text-slate-600 dark:text-zinc-400">
                            Cada envase y cartón depositado en RECI-QUITO evita obstrucciones en
                            alcantarillas, sumideros y quebradas durante las lluvias de tu sector.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {profileSubView === 'claimed' && (
                    <div className="space-y-2.5">
                      <h3 className="font-display text-[16px] font-bold">
                        Recompensas Reclamadas
                      </h3>
                      {redeemedHistory.length === 0 ? (
                        <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-5 text-center space-y-3">
                          <p className="text-[13px] text-slate-600 dark:text-zinc-400">
                            Aún no has canjeado recompensas en esta sesión.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('rewards')}
                            className="px-4 py-2 rounded-full bg-[#16A34A] dark:bg-[#19733C] text-white text-[12.5px] font-bold cursor-pointer"
                          >
                            Explorar Recompensas
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {redeemedHistory.map((item) => {
                            const matchedReward = QUITO_REWARDS.find((r) => r.id === item.rewardId);
                            const isMetro = item.rewardId === 'rew-metro';
                            const isUsed = item.status === 'used';
                            const canAffordAnother = matchedReward
                              ? user.ecoPoints >= matchedReward.cost
                              : false;
                            return (
                              <div
                                key={item.id}
                                className="rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-3.5 space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <p className="text-[13px] font-bold truncate">{item.title}</p>
                                      <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                          isUsed
                                            ? 'bg-slate-200/80 dark:bg-[#1C211E] text-slate-500 dark:text-zinc-400'
                                            : 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]'
                                        }`}
                                      >
                                        {isUsed ? 'Usado' : 'Activo'}
                                      </span>
                                    </div>
                                    <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                      {item.partner} · {item.cost} pts
                                    </p>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      isMetro
                                        ? handleViewMetroQr(item.id)
                                        : setActiveCouponClaimId(item.id)
                                    }
                                    className="min-h-[34px] rounded-full bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] text-white px-3 py-1 flex items-center gap-1.5 text-[12px] font-display font-bold shrink-0 cursor-pointer transition-colors"
                                  >
                                    <QrCode className="w-3.5 h-3.5 shrink-0" />
                                    <span>Ver QR</span>
                                  </button>
                                </div>

                                <div className="flex items-center gap-2">
                                  {matchedReward && (
                                    <button
                                      type="button"
                                      onClick={() => handleRedeem(matchedReward, true)}
                                      className={`flex-1 min-h-[32px] rounded-xl border px-3 py-1 text-[11.5px] font-semibold cursor-pointer transition-colors tabular-nums ${
                                        canAffordAnother
                                          ? 'bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border-[#E2E8F0] dark:border-[#262D2A] text-slate-700 dark:text-zinc-200'
                                          : 'bg-slate-50 dark:bg-[#141816] border-[#E2E8F0] dark:border-[#222825] text-slate-400 dark:text-zinc-500'
                                      }`}
                                    >
                                      Canjear de nuevo ({matchedReward.cost} pts)
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {profileSubView === 'edit' && (
                    <div className="space-y-3.5 rounded-2xl bg-white dark:bg-[#141816] border border-[#E2E8F0] dark:border-[#222825] p-4">
                      <h3 className="font-display text-[16px] font-bold">Editar Perfil</h3>
                      <div>
                        <label
                          htmlFor="edit-fullname"
                          className="block text-[12px] font-semibold text-slate-600 dark:text-zinc-300 mb-1"
                        >
                          Nombre completo
                        </label>
                        <input
                          id="edit-fullname"
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[13.5px] focus:outline-none focus:border-[#22C55E]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="edit-email"
                          className="block text-[12px] font-semibold text-slate-600 dark:text-zinc-300 mb-1"
                        >
                          Correo electrónico
                        </label>
                        <input
                          id="edit-email"
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[13.5px] focus:outline-none focus:border-[#22C55E]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveProfileEdit}
                        className="w-full min-h-[44px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[13.5px] cursor-pointer"
                      >
                        Guardar cambios
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Bottom Navigation Bar */}
      <nav
        aria-label="Navegación principal"
        className="absolute bottom-5 left-4 right-4 z-30 rounded-2xl bg-white/95 dark:bg-[#141816] backdrop-blur-md dark:backdrop-blur-none border border-[#E2E8F0] dark:border-[#222825] px-2 py-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.10)] dark:shadow-none grid grid-cols-4 gap-1 transition-colors"
      >
        {(
          [
            { id: 'home', label: 'Inicio', icon: Home },
            { id: 'map', label: 'Mapa', icon: MapPin },
            { id: 'rewards', label: 'Recompensas', icon: Gift },
            { id: 'profile', label: 'Perfil', icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'profile') setProfileSubView('menu');
              }}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#22C55E]/14 text-[#16A34A] dark:text-[#22C55E]'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 1.9} />
              <span className="text-[10px] font-semibold whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Interactive "Registrar Entrega" Bottom Sheet with Automatic QR Machine Scanner */}
      <AnimatePresence>
        {deliverySheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeliverySheetOpen(false)}
              className="absolute inset-0 z-40 bg-slate-900/50 dark:bg-black/65 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="absolute bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white dark:bg-[#141816] text-[#0F172A] dark:text-white border-t border-[#E2E8F0] dark:border-[#222825] px-5 pt-3 pb-7 shadow-[0_-14px_40px_rgba(15,23,42,0.2)] dark:shadow-none max-h-[86%] overflow-y-auto phone-scroll"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700 mx-auto mb-3" />

              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-[17px] font-extrabold">
                    Registrar Entrega
                  </h3>
                  <p className="text-[12px] text-slate-500 dark:text-zinc-400">
                    Escanea el ticket QR emitido por la máquina recicladora
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeliverySheetOpen(false)}
                  aria-label="Cerrar panel"
                  className="min-h-[40px] min-w-[40px] rounded-full bg-slate-100 dark:bg-[#151917] hover:bg-slate-200 dark:hover:bg-[#1B201D] dark:border dark:border-[#262D2A] flex items-center justify-center text-slate-600 dark:text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Punto de entrega selector */}
                <div>
                  <label
                    htmlFor="delivery-station"
                    className="block text-[12px] font-semibold text-slate-700 dark:text-zinc-300 mb-1"
                  >
                    Punto de entrega
                  </label>
                  <select
                    id="delivery-station"
                    value={selectedStationId}
                    onChange={(e) => setSelectedStationId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[13px] font-medium text-[#0F172A] dark:text-white focus:outline-none focus:border-[#22C55E] cursor-pointer"
                  >
                    {QUITO_COLLECTION_POINTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sector})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Animated QR Scanner Viewfinder */}
                {!scannedTicket ? (
                  <div className="space-y-3">
                    <div className="relative h-44 rounded-2xl bg-[#0C0E0D] border border-[#222825] overflow-hidden flex flex-col items-center justify-center">
                      {/* Viewfinder corner brackets */}
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        <span className="absolute top-0 left-0 w-5 h-5 border-t-[3px] border-l-[3px] border-[#22C55E] rounded-tl-lg" />
                        <span className="absolute top-0 right-0 w-5 h-5 border-t-[3px] border-r-[3px] border-[#22C55E] rounded-tr-lg" />
                        <span className="absolute bottom-0 left-0 w-5 h-5 border-b-[3px] border-l-[3px] border-[#22C55E] rounded-bl-lg" />
                        <span className="absolute bottom-0 right-0 w-5 h-5 border-b-[3px] border-r-[3px] border-[#22C55E] rounded-br-lg" />

                        <QrCode
                          className={`w-16 h-16 transition-opacity ${
                            isScanningQr ? 'text-[#22C55E] opacity-100' : 'text-white/75 opacity-80'
                          }`}
                          strokeWidth={1.6}
                        />

                        {/* Animated scanning laser line (compositor transform only) */}
                        <motion.div
                          aria-hidden="true"
                          animate={{ y: [-44, 44, -44] }}
                          transition={{
                            duration: isScanningQr ? 0.65 : 2.1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className="absolute inset-x-1 h-[2.5px] rounded-full bg-[#22C55E]"
                        />
                      </div>

                      <p className="mt-2.5 text-[11.5px] font-medium text-zinc-300">
                        {isScanningQr
                          ? 'Leyendo desglose de la máquina...'
                          : 'Apunta al código QR del ticket impreso'}
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSimulateQrScan}
                      disabled={isScanningQr}
                      className="w-full min-h-[48px] rounded-2xl bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] disabled:opacity-70 text-white font-display font-bold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <ScanLine className="w-4 h-4 shrink-0" />
                      <span>
                        {isScanningQr
                          ? 'Escaneando ticket QR...'
                          : 'Simular escaneo de ticket QR de máquina'}
                      </span>
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    {/* Auto-filled breakdown detected by machine */}
                    <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#0F1211] border border-[#22C55E]/40 dark:border-[#222825] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[12px] font-bold text-[#16A34A] dark:text-[#22C55E]">
                          <CheckCircle2 className="w-4 h-4" />
                          Ticket {scannedTicket.ticketId} detectado
                        </span>
                        <button
                          type="button"
                          onClick={handleSimulateQrScan}
                          className="text-[11.5px] font-semibold text-slate-500 dark:text-zinc-400 hover:underline cursor-pointer"
                        >
                          Reescanear
                        </button>
                      </div>

                      <div className="divide-y divide-[#E2E8F0] dark:divide-[#222825]">
                        {scannedTicket.items.map((item) => (
                          <div
                            key={item.material}
                            className="py-1.5 flex items-center justify-between text-[12.5px] tabular-nums"
                          >
                            <div>
                              <span className="font-medium text-[#0F172A] dark:text-zinc-200">
                                {item.material}
                              </span>
                              <span className="ml-1.5 text-[10.5px] text-slate-400 dark:text-zinc-500">
                                ({item.rateLabel})
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-slate-500 dark:text-zinc-400 font-mono">
                                {item.kg.toFixed(1)} kg
                              </span>
                              <span className="font-mono font-bold text-[#16A34A] dark:text-[#22C55E]">
                                +{item.points} pts
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#222825] flex items-center justify-between tabular-nums">
                        <div>
                          <span className="block text-[12.5px] font-bold text-[#0F172A] dark:text-white">
                            Total ({scannedTicket.totalKg.toFixed(1)} kg)
                          </span>
                          <span className="block text-[10.5px] text-slate-400 dark:text-zinc-500">
                            100 PUNTOS = $1.00 USD
                          </span>
                        </div>
                        <span className="font-mono text-[15px] font-extrabold text-[#16A34A] dark:text-[#22C55E]">
                          +{scannedTicket.totalPoints} PUNTOS
                        </span>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={handleConfirmDelivery}
                      className="w-full min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[14.5px] shadow-[0_10px_22px_-6px_rgba(249,115,22,0.42)] dark:shadow-none cursor-pointer transition-colors tabular-nums"
                    >
                      Confirmar Entrega · +{scannedTicket.totalPoints} PUNTOS
                    </motion.button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Metro de Quito Station Selector & QR Ticket Modal */}
      <MetroTicketModal
        open={metroModalOpen}
        initialStep={metroModalInitialStep}
        tickets={metroClaimsChronological}
        activeTicketId={modalMetroClaimId}
        onSelectTicket={(ticketId) => setModalMetroClaimId(ticketId)}
        onClose={() => setMetroModalOpen(false)}
        onGenerateQr={handleGenerateMetroQr}
        onMarkUsed={handleMarkUsed}
      />

      {/* Reward QR Code Detail Modal */}
      <CouponDetailModal
        claims={couponClaimsChronological}
        activeClaimId={activeCouponClaimId}
        onSelectClaim={(claimId) => setActiveCouponClaimId(claimId)}
        onClose={() => setActiveCouponClaimId(null)}
        onMarkUsed={handleMarkUsed}
      />
    </motion.div>
  );
}
