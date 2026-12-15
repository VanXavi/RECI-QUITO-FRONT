import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, TrainFront, MapPin, QrCode, CheckCircle2 } from 'lucide-react';
import { METRO_QUITO_STATIONS, type RedeemedRewardRecord } from '../types/reciquito';
import { BrandBadgeLogo } from './BrandBadges';
import { buildQrMatrix } from '../utils/qrMatrix';

interface MetroTicketModalProps {
  open: boolean;
  initialStep: 'select' | 'qr';
  tickets: RedeemedRewardRecord[];
  activeTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  onClose: () => void;
  onGenerateQr: (station: string) => void;
  onMarkUsed: (ticketId: string) => void;
}

export function MetroTicketModal({
  open,
  initialStep,
  tickets,
  activeTicketId,
  onSelectTicket,
  onClose,
  onGenerateQr,
  onMarkUsed,
}: MetroTicketModalProps) {
  const [step, setStep] = useState<'select' | 'qr'>(initialStep);
  const [station, setStation] = useState<string>(METRO_QUITO_STATIONS[0]);

  const activeTicket =
    tickets.find((t) => t.id === activeTicketId) ?? tickets[tickets.length - 1] ?? null;

  const displayStation = activeTicket?.stationName ?? station;
  const internalCode = activeTicket?.code ?? 'MTQ';
  const displayStatus = activeTicket?.status ?? 'active';

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setStation(activeTicket?.stationName ?? METRO_QUITO_STATIONS[0]);
    }
  }, [open, initialStep]);

  const qrCells = useMemo(
    () => buildQrMatrix(`${activeTicket?.id ?? 'new'}:${internalCode}:${displayStation}`),
    [activeTicket?.id, internalCode, displayStation],
  );

  const handleConfirmStation = () => {
    onGenerateQr(station);
    setStep('qr');
  };

  return (
    <AnimatePresence>
      {open && (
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
            aria-labelledby="metro-modal-title"
            className="absolute bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white dark:bg-[#141816] text-[#0F172A] dark:text-white border-t border-[#E2E8F0] dark:border-[#222825] px-5 pt-3 pb-7 shadow-[0_-14px_40px_rgba(15,23,42,0.2)] dark:shadow-none max-h-[88%] overflow-y-auto phone-scroll"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full border border-slate-200 dark:border-[#222825] overflow-hidden bg-white shrink-0">
                  <BrandBadgeLogo brandId="rew-metro" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="metro-modal-title"
                    className="font-display text-[16px] font-extrabold truncate"
                  >
                    {step === 'select'
                      ? 'Elige tu estación de ingreso'
                      : 'Boleto QR · Metro de Quito'}
                  </h3>
                  <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                    {step === 'select'
                      ? 'Línea 1 · 1 Viaje ($0.45 → $0.00)'
                      : `Estación ${displayStation}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar boleto Metro de Quito"
                className="min-h-[40px] min-w-[40px] rounded-full bg-slate-100 dark:bg-[#151917] hover:bg-slate-200 dark:hover:bg-[#1B201D] dark:border dark:border-[#262D2A] flex items-center justify-center text-slate-600 dark:text-zinc-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === 'select' ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#222825] p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E11D48]/12 text-[#E11D48] flex items-center justify-center shrink-0">
                    <TrainFront className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#0F172A] dark:text-white">
                      1 Viaje en Metro de Quito
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                      Canje de 80 PUNTOS · Paga $0.00 en torniquete
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="metro-station-select"
                    className="block text-[12px] font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                  >
                    Estación de ingreso (Línea 1)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#F97316] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="metro-station-select"
                      value={station}
                      onChange={(e) => setStation(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#252C29] text-[13.5px] font-medium text-[#0F172A] dark:text-white focus:outline-none focus:border-[#22C55E] cursor-pointer"
                    >
                      {METRO_QUITO_STATIONS.map((st, idx) => (
                        <option key={st} value={st}>
                          {idx + 1}. {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleConfirmStation}
                  className="w-full min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-[14.5px] shadow-[0_10px_22px_-6px_rgba(249,115,22,0.42)] dark:shadow-none flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>Generar Boleto QR</span>
                </motion.button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                {/* Minimalist Horizontal Selector when multiple Metro tickets exist */}
                {tickets.length > 1 && (
                  <div
                    role="tablist"
                    aria-label="Seleccionar boleto del Metro"
                    className="flex items-center gap-1.5 overflow-x-auto pb-1 phone-scroll"
                  >
                    {tickets.map((t, index) => {
                      const selected = t.id === activeTicket?.id;
                      const used = t.status === 'used';
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => onSelectTicket(t.id)}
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
                          <span>
                            Boleto {index + 1} · {t.stationName ?? 'Quito'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#0F1211] border border-[#E2E8F0] dark:border-[#222825] p-4 flex flex-col items-center text-center">
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A]/12 text-[#16A34A] dark:text-[#22C55E] text-[12px] font-bold">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Estación {displayStation}</span>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        displayStatus === 'used'
                          ? 'bg-slate-200/80 dark:bg-[#1C211E] text-slate-500 dark:text-zinc-400'
                          : 'bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]'
                      }`}
                    >
                      {displayStatus === 'used' ? 'Usado' : 'Activo'}
                    </span>
                  </div>

                  {/* Crisp High-Contrast QR Code on Pure White Surface */}
                  <div
                    className={`bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm dark:shadow-none ${
                      displayStatus === 'used' ? 'opacity-60' : ''
                    }`}
                  >
                    <svg
                      viewBox="0 0 21 21"
                      className="w-40 h-40 block"
                      shapeRendering="crispEdges"
                      role="img"
                      aria-label={`Código QR de ingreso para estación ${displayStation}`}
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
                    {displayStatus === 'used'
                      ? 'Boleto validado en torniquete'
                      : 'Válido para 1 ingreso • Escanea en el lector del torniquete'}
                  </p>
                </div>

                <div className="space-y-2">
                  {displayStatus === 'active' && activeTicket && (
                    <button
                      type="button"
                      onClick={() => onMarkUsed(activeTicket.id)}
                      className="w-full min-h-[42px] rounded-2xl bg-[#F4F7F5] dark:bg-[#151917] hover:bg-slate-200/70 dark:hover:bg-[#1B201D] border border-[#E2E8F0] dark:border-[#262D2A] text-[13px] font-semibold text-slate-700 dark:text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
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
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
