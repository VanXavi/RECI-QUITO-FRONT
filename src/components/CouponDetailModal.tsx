import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2 } from 'lucide-react';
import { QUITO_REWARDS, type RedeemedRewardRecord } from '../types/reciquito';
import { BrandBadgeLogo } from './BrandBadges';
import { buildQrMatrix } from '../utils/qrMatrix';

interface CouponDetailModalProps {
  claims: RedeemedRewardRecord[];
  activeClaimId: string | null;
  onSelectClaim: (claimId: string) => void;
  onClose: () => void;
  onMarkUsed: (claimId: string) => void;
}

export function CouponDetailModal({
  claims,
  activeClaimId,
  onSelectClaim,
  onClose,
  onMarkUsed,
}: CouponDetailModalProps) {
  const claim =
    activeClaimId !== null
      ? claims.find((c) => c.id === activeClaimId) ?? claims[claims.length - 1] ?? null
      : null;
  const matchedReward = claim
    ? QUITO_REWARDS.find((r) => r.id === claim.rewardId) ?? null
    : null;
  const isUsed = claim?.status === 'used';

  const qrCells = useMemo(
    () =>
      claim
        ? buildQrMatrix(`${claim.id}:${claim.code}:${claim.rewardId}:${claim.timestamp}`)
        : [],
    [claim?.id, claim?.code, claim?.rewardId, claim?.timestamp],
  );

  return (
    <AnimatePresence>
      {claim && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 z-40 bg-slate-900/55 dark:bg-black/70 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="coupon-modal-title"
            className="absolute bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white dark:bg-[#141816] text-[#0F172A] dark:text-white border-t border-[#E2E8F0] dark:border-[#222825] px-5 pt-3 pb-7 shadow-[0_-14px_40px_rgba(15,23,42,0.2)] dark:shadow-none max-h-[88%] overflow-y-auto phone-scroll"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full border border-slate-200 dark:border-[#222825] overflow-hidden bg-white shrink-0">
                  <BrandBadgeLogo brandId={claim.rewardId} />
                </div>
                <div className="min-w-0">
                  <h3
                    id="coupon-modal-title"
                    className="font-display text-[15.5px] font-extrabold truncate"
                  >
                    {claim.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                    {claim.partner} · {claim.cost} puntos
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar código QR"
                className="min-h-[40px] min-w-[40px] rounded-full bg-slate-100 dark:bg-[#151917] hover:bg-slate-200 dark:hover:bg-[#1B201D] dark:border dark:border-[#262D2A] flex items-center justify-center text-slate-600 dark:text-zinc-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Minimalist Horizontal Selector when multiple QR coupons for this reward exist */}
            {claims.length > 1 && (
              <div
                role="tablist"
                aria-label="Seleccionar cupón QR"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-3 phone-scroll"
              >
                {claims.map((c, index) => {
                  const selected = c.id === claim.id;
                  const used = c.status === 'used';
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => onSelectClaim(c.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#16A34A] dark:bg-[#19733C] border-transparent text-white'
                          : 'bg-[#F4F7F5] dark:bg-[#0F1211] border-[#E2E8F0] dark:border-[#222825] text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-[#1B201D]'
                      } ${used && !selected ? 'opacity-65' : ''}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          selected
                            ? used
                              ? 'bg-white/60'
                              : 'bg-white'
                            : used
                              ? 'bg-slate-400 dark:bg-zinc-500'
                              : 'bg-[#22C55E]'
                        }`}
                      />
                      <span>Cupón {index + 1}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Official Promo Visual on Pure White */}
            {matchedReward && (
              <div
                className={`h-28 w-full rounded-2xl border border-[#E2E8F0] dark:border-[#222825] overflow-hidden mb-3 flex items-center justify-center ${
                  matchedReward.imageFit === 'contain'
                    ? 'bg-white p-2'
                    : 'bg-slate-100 dark:bg-[#0F1211]'
                }`}
              >
                <img
                  src={matchedReward.imageUrl}
                  alt={matchedReward.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${
                    matchedReward.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                  }`}
                />
              </div>
            )}

            <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#222825] p-4 flex flex-col items-center text-center">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-3 ${
                  isUsed
                    ? 'bg-slate-200/80 dark:bg-[#1C211E] text-slate-500 dark:text-zinc-400'
                    : 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]'
                }`}
              >
                {isUsed ? 'Usado' : 'Activo'}
              </span>

              {/* Crisp High-Contrast QR Code on Pure White Surface (Zero visible text underneath) */}
              <div
                className={`bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm dark:shadow-none ${
                  isUsed ? 'opacity-60' : ''
                }`}
              >
                <svg
                  viewBox="0 0 21 21"
                  className="w-40 h-40 block"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`Código QR de canje para ${claim.partner}`}
                >
                  <rect width="21" height="21" fill="#FFFFFF" />
                  {qrCells.map((row, r) =>
                    row.map((filled, c) =>
                      filled ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c}
                          y={r}
                          width="1"
                          height="1"
                          fill="#0F172A"
                        />
                      ) : null,
                    ),
                  )}
                </svg>
              </div>

              <p className="mt-3 text-[12px] font-medium text-slate-600 dark:text-zinc-300">
                {isUsed
                  ? 'Este cupón QR ya fue marcado como usado'
                  : 'Válido para 1 canje • Presenta este código QR en caja'}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              {!isUsed && (
                <button
                  type="button"
                  onClick={() => onMarkUsed(claim.id)}
                  className="w-full min-h-[44px] rounded-2xl bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border border-[#E2E8F0] dark:border-[#262D2A] text-[13px] font-semibold text-slate-700 dark:text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
                  <span>Marcar como usado</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[46px] rounded-2xl bg-[#16A34A] dark:bg-[#19733C] hover:bg-[#15803D] dark:hover:bg-[#1E8245] text-white font-display font-bold text-[14px] cursor-pointer transition-colors"
              >
                Listo
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
