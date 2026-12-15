export type ScreenId = 'welcome' | 'login' | 'signup' | 'dashboard';

export type DashboardTab = 'home' | 'map' | 'rewards' | 'profile';

export type QuitoSector = 'San Roque' | 'Yavirac' | 'La Carolina' | 'Solanda';

export interface UserProfile {
  name: string;
  fullName: string;
  email: string;
  sector: QuitoSector;
  level: number;
  ecoPoints: number;
  recycledKg: number;
  drainsProtected: number;
  petKg: number;
  aluminumKg: number;
  cardboardKg: number;
}

export interface CollectionPoint {
  id: string;
  name: string;
  sector: QuitoSector;
  address: string;
  hours: string;
  capacityPercent: number;
  materials: string[];
  distanceKm: string;
  coords: { x: number; y: number };
}

export interface DeliveryRecord {
  id: string;
  material: string;
  amountLabel: string;
  stationName: string;
  sector: QuitoSector;
  points: number;
  dateLabel: string;
}

export interface RewardItem {
  id: string;
  title: string;
  partner: string;
  originalPrice: string;
  promoPrice: string;
  promoText: string;
  sectorNote: string;
  cost: number;
  codePrefix: string;
  imageUrl: string;
  imageFit: 'cover' | 'contain';
  imageBgClass?: string;
  discountBadge?: string;
}

export const METRO_QUITO_STATIONS: string[] = [
  'Quitumbe',
  'Morán Valverde',
  'Solanda',
  'Cardenal de la Torre',
  'El Recreo',
  'La Magdalena',
  'San Francisco',
  'La Alameda',
  'El Ejido',
  'Universidad Central',
  'La Pradera',
  'La Carolina',
  'Iñaquito',
  'Jipijapa',
  'El Labrador',
];

export interface RedeemedRewardRecord {
  id: string;
  rewardId: string;
  userId: string;
  title: string;
  partner: string;
  code: string;
  cost: number;
  status: 'active' | 'used';
  timestamp: number;
  stationName?: string;
}

export interface QrTicketBreakdownItem {
  material: string;
  kg: number;
  rateLabel: string;
  points: number;
}

export interface ScannedQrTicket {
  ticketId: string;
  items: QrTicketBreakdownItem[];
  totalKg: number;
  totalPoints: number;
}

export const QUITO_COLLECTION_POINTS: CollectionPoint[] = [
  {
    id: 'cp-yavirac',
    name: 'Punto Verde Yavirac',
    sector: 'Yavirac',
    address: 'García Moreno S4-35 y Ambato',
    hours: '07:00 – 19:00',
    capacityPercent: 38,
    materials: ['PET', 'Cartón', 'Latas', 'Vidrio'],
    distanceKm: '0.4 km',
    coords: { x: 46, y: 58 },
  },
  {
    id: 'cp-sanroque',
    name: 'Punto Verde San Roque',
    sector: 'San Roque',
    address: 'Av. Mariscal Sucre y Loja',
    hours: '06:30 – 18:30',
    capacityPercent: 62,
    materials: ['PET', 'Cartón', 'Latas'],
    distanceKm: '1.2 km',
    coords: { x: 35, y: 51 },
  },
  {
    id: 'cp-carolina',
    name: 'Punto Verde La Carolina',
    sector: 'La Carolina',
    address: 'Av. Naciones Unidas y Amazonas',
    hours: '08:00 – 20:00',
    capacityPercent: 31,
    materials: ['PET', 'Cartón', 'Latas', 'Vidrio'],
    distanceKm: '5.4 km',
    coords: { x: 64, y: 21 },
  },
  {
    id: 'cp-10agosto',
    name: 'Estación Av. 10 de Agosto',
    sector: 'La Carolina',
    address: 'Av. 10 de Agosto y Av. Patria',
    hours: '07:30 – 19:00',
    capacityPercent: 49,
    materials: ['PET', 'Cartón', 'Latas'],
    distanceKm: '3.6 km',
    coords: { x: 52, y: 36 },
  },
  {
    id: 'cp-solanda',
    name: 'Módulo Ecológico Solanda',
    sector: 'Solanda',
    address: 'Av. Teniente Hugo Ortiz y Ajaví',
    hours: '07:30 – 18:00',
    capacityPercent: 44,
    materials: ['PET', 'Cartón', 'Latas', 'Vidrio'],
    distanceKm: '6.4 km',
    coords: { x: 43, y: 83 },
  },
];

// Economía real Ecuador: 100 PUNTOS = $1.00 USD
// PET: 30 pts/kg · Latas de aluminio: 45 pts/kg · Cartón seco: 8 pts/kg
export const QR_TICKET_PRESETS: ScannedQrTicket[] = [
  {
    ticketId: 'RQ-8492',
    items: [
      { material: 'Botellas PET', kg: 2.5, rateLabel: '30 pts/kg', points: 75 },
      { material: 'Cartón seco', kg: 1.8, rateLabel: '8 pts/kg', points: 14 },
      { material: 'Latas de aluminio', kg: 0.5, rateLabel: '45 pts/kg', points: 23 },
    ],
    totalKg: 4.8,
    totalPoints: 112,
  },
  {
    ticketId: 'RQ-9104',
    items: [
      { material: 'Botellas PET', kg: 3.0, rateLabel: '30 pts/kg', points: 90 },
      { material: 'Cartón seco', kg: 2.5, rateLabel: '8 pts/kg', points: 20 },
      { material: 'Latas de aluminio', kg: 0.4, rateLabel: '45 pts/kg', points: 18 },
    ],
    totalKg: 5.9,
    totalPoints: 128,
  },
];

export const INITIAL_DELIVERIES: DeliveryRecord[] = [
  {
    id: 'del-1',
    material: 'Botellas PET',
    amountLabel: '2.5 kg · Ticket RQ-8105',
    stationName: 'Punto Verde Yavirac',
    sector: 'Yavirac',
    points: 75,
    dateLabel: 'Hoy, 16:20',
  },
  {
    id: 'del-2',
    material: 'Latas de aluminio',
    amountLabel: '0.6 kg · Ticket RQ-7944',
    stationName: 'Punto Verde San Roque',
    sector: 'San Roque',
    points: 27,
    dateLabel: 'Ayer, 11:05',
  },
  {
    id: 'del-3',
    material: 'Cartón seco',
    amountLabel: '2.0 kg · Ticket RQ-7621',
    stationName: 'Centro Acopio Cruz del Papa',
    sector: 'La Carolina',
    points: 16,
    dateLabel: '10 dic, 18:15',
  },
];

export const QUITO_REWARDS: RewardItem[] = [
  {
    id: 'rew-metro',
    title: '1 Viaje en Metro de Quito',
    partner: 'Metro de Quito',
    originalPrice: '$0.45',
    promoPrice: '$0.00',
    promoText: 'Paga $0.00',
    sectorNote: 'Válido en todas las 15 estaciones',
    cost: 80,
    codePrefix: 'MTQ',
    imageUrl: '/assets/aistudio/image_6d9f683b.png',
    imageFit: 'cover',
  },
  {
    id: 'rew-kfc',
    title: 'Descuento en Big Box Clásico KFC',
    partner: 'KFC Ecuador',
    originalPrice: '$5.99',
    promoPrice: '$1.00',
    promoText: 'Paga solo $1.00',
    sectorNote: 'Locales de Quito y centros comerciales',
    cost: 200,
    codePrefix: 'KFC',
    imageUrl: '/assets/aistudio/kfc_combo_clean.png',
    imageFit: 'contain',
    imageBgClass: 'bg-white pt-7 px-2 pb-1',
    discountBadge: 'CUPÓN DE DESCUENTO',
  },
  {
    id: 'rew-mcdonalds',
    title: 'Descuento en Combo Big Mac Mediano',
    partner: "McDonald's",
    originalPrice: '$6.50',
    promoPrice: '$1.00',
    promoText: 'Paga solo $1.00',
    sectorNote: 'Canje en mostrador y AutoMac',
    cost: 220,
    codePrefix: 'MCD',
    imageUrl: '/assets/aistudio/image_efb139c3.png',
    imageFit: 'contain',
    imageBgClass: 'bg-white pt-7 px-2 pb-1',
    discountBadge: 'CUPÓN DE DESCUENTO',
  },
  {
    id: 'rew-kobe',
    title: 'Descuento en Combo 50 Bocados Sushi',
    partner: 'Kobe Sushi & Rolls',
    originalPrice: '$24.00',
    promoPrice: '$12.00',
    promoText: 'Paga solo $12.00',
    sectorNote: 'Promoción válida solo en KOBE Quito',
    cost: 250,
    codePrefix: 'KOB',
    imageUrl: '/assets/aistudio/image_cc49c117.png',
    imageFit: 'contain',
    imageBgClass: 'bg-white pt-7 px-1.5 pb-1',
    discountBadge: 'CUPÓN DE DESCUENTO',
  },
  {
    id: 'rew-multicines',
    title: 'Entrada 2D con 50% de descuento',
    partner: 'Multicines',
    originalPrice: '$6.50',
    promoPrice: '$3.25',
    promoText: 'Paga solo $3.25',
    sectorNote: 'CCI, El Recreo, Condado y Scala',
    cost: 180,
    codePrefix: 'MLT',
    imageUrl: '/assets/aistudio/image_2eb79e1b.png',
    imageFit: 'contain',
    imageBgClass: 'bg-white p-2.5',
  },
  {
    id: 'rew-teleferiqo',
    title: '2x1 en ascenso en el TelefériQo de Quito',
    partner: 'TelefériQo Quito',
    originalPrice: '$10.00',
    promoPrice: '2x1',
    promoText: '2x1 en entradas',
    sectorNote: 'Estación base Cruz Loma · Pichincha',
    cost: 500,
    codePrefix: 'TLF',
    imageUrl: '/assets/teleferiqo_quito.svg',
    imageFit: 'contain',
    imageBgClass: 'bg-white pt-6 px-2 pb-1',
    discountBadge: 'CUPÓN 2x1',
  },
  {
    id: 'rew-gelatomix',
    title: '50% de descuento en tu segundo helado con queso en GelatoMix',
    partner: 'GelatoMix',
    originalPrice: '$5.50',
    promoPrice: '50% OFF',
    promoText: '50% en el 2do',
    sectorNote: 'Locales de Quito · Helados con Queso',
    cost: 250,
    codePrefix: 'GMX',
    imageUrl: '/assets/aistudio/image_bfa253e1.png',
    imageFit: 'contain',
    imageBgClass: 'bg-white pt-7 px-2 pb-1',
    discountBadge: 'CUPÓN DE DESCUENTO',
  },
];

export const DEFAULT_USER: UserProfile = {
  name: 'Iván',
  fullName: 'Iván Sevilla',
  email: 'ivan.sevilla@yavirac.edu.ec',
  sector: 'Yavirac',
  level: 2,
  ecoPoints: 240,
  recycledKg: 18.4,
  drainsProtected: 14,
  petKg: 11.6,
  aluminumKg: 3.8,
  cardboardKg: 3.0,
};
