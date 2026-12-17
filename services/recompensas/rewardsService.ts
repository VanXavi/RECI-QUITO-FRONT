import type {
  DeliveryRecord,
  QrTicketBreakdownItem,
  QuitoSector,
  RedeemedRewardRecord,
  RewardItem,
  UserProfile,
} from '../../src/types/reciquito';
import { apiRequest } from '../api/httpClient';

export interface SubmitDeliveryPayload {
  stationId: string;
  stationName: string;
  qrCode: string;
  isSimulated: boolean;
  items: QrTicketBreakdownItem[];
  totalKg: number;
  totalPoints: number;
}

export async function submitDeliveryToApi(
  payload: SubmitDeliveryPayload,
): Promise<{ stationName: string; pointsEarned: number }> {
  const raw = await apiRequest<Record<string, unknown>>('/recycling/deliveries', {
    method: 'POST',
    body: {
      stationId: payload.stationId,
      station_id: payload.stationId,
      qrCode: payload.qrCode,
      qr_code: payload.qrCode,
      isSimulated: payload.isSimulated,
      is_simulated: payload.isSimulated,
      items: payload.items,
      totalKg: payload.totalKg,
      total_kg: payload.totalKg,
      totalPoints: payload.totalPoints,
    },
  });
  const data = ((raw?.data as Record<string, unknown>) ?? raw) as Record<string, unknown>;
  return {
    stationName: String(
      data?.stationName ?? data?.station_name ?? payload.stationName,
    ),
    pointsEarned: Number(
      data?.pointsEarned ?? data?.points_earned ?? data?.points ?? payload.totalPoints,
    ),
  };
}

export async function fetchRecentDeliveries(): Promise<DeliveryRecord[]> {
  try {
    const raw = await apiRequest<{ data?: unknown[] } | unknown[]>(
      '/recycling/deliveries?page=1&per_page=20',
      { method: 'GET' },
    );
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    return list.map((item, idx) => {
      const d = item as Record<string, unknown>;
      const pts = Number(d.points ?? d.pointsEarned ?? d.points_earned ?? 0);
      return {
        id: String(d.id ?? `del-${idx}`),
        material: String(d.material ?? 'Material reciclado'),
        amountLabel: String(d.amountLabel ?? d.amount_label ?? `${d.kg ?? 0} kg`),
        stationName: String(d.stationName ?? d.station_name ?? 'Punto Verde'),
        sector: (d.sector as QuitoSector) ?? 'La Carolina',
        points: pts,
        pointsEarned: pts,
        dateLabel: String(d.dateLabel ?? d.date_label ?? d.timestampLabel ?? 'Reciente'),
      };
    });
  } catch {
    return [];
  }
}

const BRAND_PREFIXES: Record<string, string> = {
  'rew-metro': 'MTQ',
  'rew-kfc': 'KF',
  'rew-mcdonalds': 'MC',
  'rew-kobe': 'KB',
  'rew-multicines': 'ML',
  'rew-teleferiqo': 'TL',
  'rew-gelatomix': 'GM',
};

export function generateInternalCode(rewardId: string): string {
  const prefix = BRAND_PREFIXES[rewardId] ?? 'RQ';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}${suffix}`;
}

export async function fetchRedemptions(): Promise<RedeemedRewardRecord[]> {
  try {
    const raw = await apiRequest<{ data?: unknown[] } | unknown[]>(
      '/redemptions',
      { method: 'GET' },
    );
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    return list.map((item, idx) => {
      const r = item as Record<string, unknown>;
      const rawStatus = String(r.status ?? 'active').toLowerCase();
      const status: 'active' | 'used' = rawStatus === 'used' ? 'used' : 'active';
      return {
        id: String(r.id ?? `clm-${idx}`),
        rewardId: String(r.rewardId ?? r.reward_id ?? 'rew-kfc'),
        userId: String(r.userId ?? r.user_id ?? ''),
        title: String(r.title ?? r.rewardTitle ?? 'Recompensa'),
        partner: String(r.partner ?? 'Aliado'),
        code: String(r.code ?? ''),
        couponCode: (r.couponCode ?? r.coupon_code) as string | undefined,
        cost: Number(r.cost ?? r.points ?? 0),
        status,
        timestamp: Number(r.timestamp ?? Date.now()),
        stationName: (r.stationName ?? r.station_name) as string | undefined,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchDashboardSummary(): Promise<Partial<UserProfile> | null> {
  try {
    const raw = await apiRequest<Record<string, unknown>>('/dashboard/summary', {
      method: 'GET',
    });
    const d = ((raw?.data as Record<string, unknown>) ?? raw) as Record<string, unknown>;
    if (!d || typeof d !== 'object') return null;
    return {
      ecoPoints:
        d.ecoPoints !== undefined || d.eco_points !== undefined || d.points !== undefined
          ? Number(d.ecoPoints ?? d.eco_points ?? d.points ?? 0)
          : undefined,
      recycledKg:
        d.recycledKg !== undefined || d.recycled_kg !== undefined
          ? Number(d.recycledKg ?? d.recycled_kg ?? 0)
          : undefined,
      petKg:
        d.petKg !== undefined || d.pet_kg !== undefined
          ? Number(d.petKg ?? d.pet_kg ?? 0)
          : undefined,
      aluminumKg:
        d.aluminumKg !== undefined || d.aluminum_kg !== undefined
          ? Number(d.aluminumKg ?? d.aluminum_kg ?? 0)
          : undefined,
      cardboardKg:
        d.cardboardKg !== undefined || d.cardboard_kg !== undefined
          ? Number(d.cardboardKg ?? d.cardboard_kg ?? 0)
          : undefined,
      drainsProtected:
        d.drainsProtected !== undefined || d.drains_protected !== undefined
          ? Number(d.drainsProtected ?? d.drains_protected ?? 0)
          : undefined,
    };
  } catch {
    return null;
  }
}

export interface LogDeliveryInput {
  material: string;
  amountLabel: string;
  stationName: string;
  sector: QuitoSector;
  points: number;
  kg: number;
  items?: QrTicketBreakdownItem[];
}

export function buildDeliveryRecord(delivery: LogDeliveryInput): DeliveryRecord {
  return {
    id: `del-${Date.now()}`,
    material: delivery.material,
    amountLabel: delivery.amountLabel,
    stationName: delivery.stationName,
    sector: delivery.sector,
    points: delivery.points,
    dateLabel: 'Ahora',
  };
}

export function applyDeliveryToProfile(
  prev: UserProfile,
  delivery: LogDeliveryInput,
): UserProfile {
  let addPet = 0;
  let addAluminum = 0;
  let addCardboard = 0;

  if (delivery.items && delivery.items.length > 0) {
    for (const item of delivery.items) {
      const name = item.material.toLowerCase();
      if (name.includes('pet')) addPet += item.kg;
      else if (name.includes('lata') || name.includes('aluminio')) addAluminum += item.kg;
      else addCardboard += item.kg;
    }
  } else {
    addPet = Number((delivery.kg * 0.63).toFixed(1));
    addAluminum = Number((delivery.kg * 0.21).toFixed(1));
    addCardboard = Number((delivery.kg - addPet - addAluminum).toFixed(1));
  }

  const nextPoints = prev.ecoPoints + delivery.points;
  const nextLevel = Math.max(prev.level, Math.floor(nextPoints / 1000) + 1);
  const nextPet = Number((prev.petKg + addPet).toFixed(1));
  const nextAluminum = Number((prev.aluminumKg + addAluminum).toFixed(1));
  const nextCardboard = Number((prev.cardboardKg + addCardboard).toFixed(1));

  return {
    ...prev,
    ecoPoints: nextPoints,
    level: nextLevel,
    petKg: nextPet,
    aluminumKg: nextAluminum,
    cardboardKg: nextCardboard,
    recycledKg: Number((nextPet + nextAluminum + nextCardboard).toFixed(1)),
    drainsProtected: prev.drainsProtected + 1,
  };
}

const COUPON_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // A-Z sin O ni I
const COUPON_DIGITS = '0123456789';

export function generateDiscountCouponCode(): string {
  const chars: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    chars.push(COUPON_LETTERS[Math.floor(Math.random() * COUPON_LETTERS.length)]);
  }
  for (let i = 0; i < 2; i += 1) {
    chars.push(COUPON_DIGITS[Math.floor(Math.random() * COUPON_DIGITS.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function createRedeemedClaim(
  user: UserProfile,
  reward: RewardItem,
  stationName?: string,
  backendCouponCode?: string,
): RedeemedRewardRecord | null {
  if (user.ecoPoints < reward.cost) return null;
  const now = Date.now();
  const isDiscountCoupon = reward.discountBadge === 'CUPÓN DE DESCUENTO';
  return {
    id: `clm-${now}-${Math.floor(Math.random() * 1000)}`,
    rewardId: reward.id,
    userId: user.email,
    title: stationName ? `${reward.title} · ${stationName}` : reward.title,
    partner: reward.partner,
    code: generateInternalCode(reward.id),
    couponCode:
      backendCouponCode ?? (isDiscountCoupon ? generateDiscountCouponCode() : undefined),
    cost: reward.cost,
    status: 'active',
    timestamp: now,
    stationName,
  };
}

export interface EnvironmentalImpactStats {
  petCount: number;
  aluCount: number;
  containersOut: number;
  co2Avoided: number;
  petPct: number;
  aluPct: number;
  cardboardPct: number;
}

export function calculateEnvironmentalImpact(user: UserProfile): EnvironmentalImpactStats {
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

  return {
    petCount,
    aluCount,
    containersOut,
    co2Avoided,
    petPct,
    aluPct,
    cardboardPct,
  };
}
