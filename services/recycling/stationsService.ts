import { apiRequest } from '../api/httpClient';

export type StationZone = 'NORTE' | 'CENTRO' | 'SUR' | 'VALLES';
export type StationStatus = 'ACTIVE' | 'MAINTENANCE' | 'FULL';

export interface RecyclingStation {
  id: string;
  name: string;
  zone: StationZone;
  lat: number;
  lng: number;
  reference: string;
  schedule: string;
  materials: string[];
  status: StationStatus;
  fillLevel: number;
  distanceKm?: number;
}

export const OFFICIAL_QUITO_STATIONS: RecyclingStation[] = [
  {
    id: 'st-el-labrador',
    name: 'Estación El Labrador',
    zone: 'NORTE',
    lat: -0.15892,
    lng: -78.48561,
    reference: 'Intermodal Metro / Parque Bicentenario Sur',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 38,
  },
  {
    id: 'st-bicentenario',
    name: 'Parque Bicentenario',
    zone: 'NORTE',
    lat: -0.14585,
    lng: -78.48794,
    reference: 'Acceso Av. Amazonas y antiguo terminal aéreo',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 42,
  },
  {
    id: 'st-la-carolina',
    name: 'Parque La Carolina',
    zone: 'NORTE',
    lat: -0.18246,
    lng: -78.48452,
    reference: 'Bulevar Naciones Unidas y Av. Shyris',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 55,
  },
  {
    id: 'st-calderon',
    name: 'Parque Central de Calderón',
    zone: 'NORTE',
    lat: -0.09784,
    lng: -78.42315,
    reference: 'Plaza central Calderón / Carapungo',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 30,
  },
  {
    id: 'st-uce',
    name: 'Universidad Central del Ecuador',
    zone: 'CENTRO',
    lat: -0.19952,
    lng: -78.50384,
    reference: 'Entrada Av. América y Plaza Indoamérica',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 64,
  },
  {
    id: 'st-loma-grande',
    name: 'Sector La Loma Grande',
    zone: 'CENTRO',
    lat: -0.22381,
    lng: -78.50742,
    reference: 'Calle Rocafuerte / Mirador Mama Cuchara',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio'],
    status: 'ACTIVE',
    fillLevel: 28,
  },
  {
    id: 'st-24-de-mayo',
    name: 'Bulevar 24 de Mayo',
    zone: 'CENTRO',
    lat: -0.22495,
    lng: -78.51568,
    reference: 'Paseo peatonal y quebrada de Jerusalén',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 47,
  },
  {
    id: 'st-san-francisco',
    name: 'Plaza de San Francisco',
    zone: 'CENTRO',
    lat: -0.22048,
    lng: -78.51523,
    reference: 'Centro Histórico / Acceso estación Metro',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 51,
  },
  {
    id: 'st-yavirac',
    name: 'Punto Verde Yavirac',
    zone: 'CENTRO',
    lat: -0.23145,
    lng: -78.51892,
    reference: 'Sector Yavirac / Ladera El Panecillo',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 22,
  },
  {
    id: 'st-san-roque',
    name: 'Punto Verde San Roque',
    zone: 'CENTRO',
    lat: -0.22412,
    lng: -78.52164,
    reference: 'Av. Mariscal Sucre y mercado San Roque',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 60,
  },
  {
    id: 'st-el-recreo',
    name: 'Estación El Recreo',
    zone: 'SUR',
    lat: -0.25388,
    lng: -78.52189,
    reference: 'Intercambiador Metro / Trolebús Sur',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 49,
  },
  {
    id: 'st-quitumbe',
    name: 'Terminal Quitumbe',
    zone: 'SUR',
    lat: -0.29184,
    lng: -78.55392,
    reference: 'Estación Multimodal Sur / Plataforma',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 44,
  },
  {
    id: 'st-solanda',
    name: 'Parque Lineal Solanda',
    zone: 'SUR',
    lat: -0.26645,
    lng: -78.53871,
    reference: 'Av. Ajaví y Calle J (prevención desbordes)',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 35,
  },
  {
    id: 'st-cardenal-torre',
    name: 'Estación Cardenal de la Torre',
    zone: 'SUR',
    lat: -0.27312,
    lng: -78.53048,
    reference: 'Av. Cardenal de la Torre y Solanda',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio'],
    status: 'ACTIVE',
    fillLevel: 53,
  },
  {
    id: 'st-cumbaya',
    name: 'Parque Central de Cumbayá',
    zone: 'VALLES',
    lat: -0.20364,
    lng: -78.43421,
    reference: 'Plaza central Cumbayá / Zona comercial',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 31,
  },
  {
    id: 'st-tumbaco',
    name: 'Parque Central de Tumbaco',
    zone: 'VALLES',
    lat: -0.21089,
    lng: -78.40175,
    reference: 'Av. Interoceánica y parque central Tumbaco',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 26,
  },
  {
    id: 'st-san-rafael',
    name: 'San Rafael - Triángulo de Piedra',
    zone: 'VALLES',
    lat: -0.30594,
    lng: -78.45268,
    reference: 'Redondel El Triángulo / Valle de los Chillos',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 40,
  },
  {
    id: 'st-sangolqui',
    name: 'Parque Central de Sangolquí',
    zone: 'VALLES',
    lat: -0.33418,
    lng: -78.44752,
    reference: 'Parque Turismo / Centro cantón Rumiñahui',
    schedule: '09:00 AM - 10:00 PM',
    materials: ['PET', 'Aluminio', 'Cartón'],
    status: 'ACTIVE',
    fillLevel: 33,
  },
];

function normalizeZone(rawZone?: string): StationZone {
  const upper = (rawZone ?? '').toUpperCase();
  if (upper.includes('NORTE')) return 'NORTE';
  if (upper.includes('CENTRO')) return 'CENTRO';
  if (upper.includes('SUR')) return 'SUR';
  if (upper.includes('VALLE')) return 'VALLES';
  return 'NORTE';
}

function normalizeStatus(rawStatus?: string): StationStatus {
  const upper = (rawStatus ?? '').toUpperCase();
  if (upper === 'MAINTENANCE') return 'MAINTENANCE';
  if (upper === 'FULL') return 'FULL';
  return 'ACTIVE';
}

export async function fetchRecyclingStations(
  lat?: number,
  lng?: number,
): Promise<RecyclingStation[]> {
  try {
    const query =
      lat !== undefined && lng !== undefined
        ? `?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}`
        : '';
    const raw = await apiRequest<{ data?: unknown[] } | unknown[]>(
      `/recycling/stations${query}`,
      { method: 'GET' },
    );
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    if (list.length === 0) return OFFICIAL_QUITO_STATIONS;

    return list.map((item, idx) => {
      const s = item as Record<string, unknown>;
      return {
        id: String(s.id ?? `st-${idx}`),
        name: String(s.name ?? 'Punto Verde'),
        zone: normalizeZone(String(s.zone ?? s.sector ?? '')),
        lat: Number(s.lat ?? s.latitude ?? -0.215),
        lng: Number(s.lng ?? s.longitude ?? -78.485),
        reference: String(s.reference ?? s.address ?? 'Quito'),
        schedule: String(s.schedule ?? '07:00 - 19:00'),
        materials: Array.isArray(s.materials)
          ? (s.materials as string[])
          : ['PET', 'Aluminio', 'Cartón'],
        status: normalizeStatus(String(s.status ?? 'ACTIVE')),
        fillLevel: Number(s.fillLevel ?? s.fill_level ?? 35),
        distanceKm:
          s.distance_km !== undefined
            ? Number(s.distance_km)
            : s.distanceKm !== undefined
              ? Number(s.distanceKm)
              : undefined,
      };
    });
  } catch {
    return OFFICIAL_QUITO_STATIONS;
  }
}
