import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import {
  OFFICIAL_QUITO_STATIONS,
  type StationZone,
} from '../../../services/recycling/stationsService';

const ZONE_LABELS: Record<StationZone, string> = {
  NORTE: 'Norte de Quito',
  CENTRO: 'Centro de Quito',
  SUR: 'Sur de Quito',
  VALLES: 'Valles de Quito',
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useUserLocationHeader(): string {
  const [locationLabel, setLocationLabel] = useState<string>('Ubicando en Quito...');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (mounted) setLocationLabel('Quito, Ecuador');
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const { latitude, longitude } = pos.coords;

        // Zona de Quito según el Punto Verde más cercano
        let closest = OFFICIAL_QUITO_STATIONS[0];
        let minDist = Number.POSITIVE_INFINITY;
        for (const st of OFFICIAL_QUITO_STATIONS) {
          const d = haversineKm(latitude, longitude, st.lat, st.lng);
          if (d < minDist) {
            minDist = d;
            closest = st;
          }
        }
        const zoneLabel = ZONE_LABELS[closest.zone];

        // Barrio/sector con reverseGeocodeAsync
        let sectorName = '';
        try {
          const places = await Location.reverseGeocodeAsync({ latitude, longitude });
          const place = places[0];
          const rawSector =
            place?.district ||
            (place as { neighborhood?: string } | undefined)?.neighborhood ||
            place?.subregion ||
            '';
          if (rawSector && !/^quito$/i.test(rawSector.trim())) {
            sectorName = rawSector.trim().replace(/^Sector\s+/i, '');
          }
        } catch {
          // Si falla reverseGeocode, usamos solo la zona
        }

        if (mounted) {
          setLocationLabel(
            sectorName ? `Sector ${sectorName} · ${zoneLabel}` : zoneLabel,
          );
        }
      } catch {
        if (mounted) setLocationLabel('Quito, Ecuador');
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return locationLabel;
}
