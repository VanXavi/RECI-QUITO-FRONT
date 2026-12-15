import type { ReactNode } from 'react';
import { Wifi, BatteryFull, Signal } from 'lucide-react';

interface PhoneFrameProps {
  children: ReactNode;
  isDark?: boolean;
  overlayStatusBar?: boolean;
}

export function PhoneFrame({
  children,
  isDark = false,
  overlayStatusBar = false,
}: PhoneFrameProps) {
  return (
    <div className="relative flex items-center justify-center select-none">
      {/* Hardware side buttons (left: mute & volume) */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[116px] w-[3px] h-7 rounded-l-sm bg-gradient-to-b from-zinc-400 via-zinc-600 to-zinc-500"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[160px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-zinc-400 via-zinc-600 to-zinc-500"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[218px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-zinc-400 via-zinc-600 to-zinc-500"
      />
      {/* Hardware side button (right: power) */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -right-[3px] top-[178px] w-[3px] h-16 rounded-r-sm bg-gradient-to-b from-zinc-400 via-zinc-600 to-zinc-500"
      />

      {/* Outer metallic chassis */}
      <div
        className={`relative w-[372px] sm:w-[390px] h-[790px] max-h-[90vh] rounded-[50px] p-[10px] transition-shadow duration-300 ${
          isDark
            ? 'bg-gradient-to-b from-[#2E3330] via-[#1B1F1D] to-[#262B28] shadow-[0_32px_90px_-15px_rgba(0,0,0,0.88)] ring-1 ring-white/15'
            : 'bg-gradient-to-b from-[#3A403D] via-[#1E2321] to-[#2C322F] shadow-[0_32px_70px_-15px_rgba(15,23,42,0.28)] ring-1 ring-black/15'
        }`}
      >
        {/* Inner screen bezel */}
        <div
          className={`relative w-full h-full rounded-[41px] overflow-hidden ring-1 ring-black/80 flex flex-col transition-colors duration-200 ${
            isDark ? 'bg-[#0C0E0D]' : 'bg-white'
          }`}
        >
          {/* Dynamic Island + Status Bar */}
          <div
            className={`${
              overlayStatusBar
                ? 'absolute top-0 left-0 right-0 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)]'
                : `relative shrink-0 ${isDark ? 'text-white' : 'text-[#0F172A]'}`
            } z-40 h-12 px-7 pt-2.5 flex items-center justify-between pointer-events-none transition-colors duration-200`}
          >
            <span className="font-mono text-[12px] font-semibold tracking-tight tabular-nums">
              19:42
            </span>

            {/* Dynamic Island */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[112px] h-[30px] rounded-full bg-[#090B0A] ring-1 ring-white/10 flex items-center justify-end pr-2.5 shadow-inner"
            >
              <div className="w-3 h-3 rounded-full bg-[#111722] ring-1 ring-white/10 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F]/80" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 opacity-95">
              <Signal className="w-3.5 h-3.5" strokeWidth={2.2} />
              <Wifi className="w-3.5 h-3.5" strokeWidth={2.2} />
              <BatteryFull className="w-4 h-4" strokeWidth={2.2} />
            </div>
          </div>

          {/* App Viewport */}
          <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            {children}
          </div>

          {/* Home Indicator Bar */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-50 w-32 h-[4px] rounded-full transition-colors ${
              isDark ? 'bg-white/30' : 'bg-slate-900/20'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
