import { useState } from 'react';
import type { CollectionPoint, QuitoSector } from '../../../src/types/reciquito';

export const QUITO_MAP_SECTORS: ('Todos' | QuitoSector)[] = [
  'Todos',
  'Yavirac',
  'San Roque',
  'La Carolina',
  'Solanda',
];

export function useQuitoMapFilter(
  points: CollectionPoint[],
  onSelectPoint: (point: CollectionPoint) => void,
) {
  const [activeSector, setActiveSector] = useState<'Todos' | QuitoSector>('Todos');

  const filteredPoints =
    activeSector === 'Todos' ? points : points.filter((p) => p.sector === activeSector);

  const handleSelectSector = (sector: 'Todos' | QuitoSector) => {
    setActiveSector(sector);
    const first = sector === 'Todos' ? points[0] : points.find((p) => p.sector === sector);
    if (first) onSelectPoint(first);
  };

  return {
    activeSector,
    filteredPoints,
    handleSelectSector,
  };
}
