import { useEffect, useState } from 'react';
import { METRO_QUITO_STATIONS, type RedeemedRewardRecord } from '../../../src/types/reciquito';

export function useMetroTicketStep({
  visible,
  initialStep,
  tickets,
  activeTicketId,
  onGenerateQr,
}: {
  visible: boolean;
  initialStep: 'select' | 'qr';
  tickets: RedeemedRewardRecord[];
  activeTicketId: string | null;
  onGenerateQr: (station: string) => void;
}) {
  const [step, setStep] = useState<'select' | 'qr'>(initialStep);
  const [station, setStation] = useState<string>(METRO_QUITO_STATIONS[0]);

  const activeTicket =
    tickets.find((t) => t.id === activeTicketId) ?? tickets[tickets.length - 1] ?? null;

  const displayStation = activeTicket?.stationName ?? station;
  const internalCode = activeTicket?.code ?? 'MTQ';
  const displayStatus = activeTicket?.status ?? 'active';

  useEffect(() => {
    if (visible) {
      setStep(initialStep);
      setStation(activeTicket?.stationName ?? METRO_QUITO_STATIONS[0]);
    }
  }, [visible, initialStep]);

  const handleConfirmStation = () => {
    onGenerateQr(station);
    setStep('qr');
  };

  return {
    step,
    station,
    setStation,
    activeTicket,
    displayStation,
    internalCode,
    displayStatus,
    handleConfirmStation,
  };
}
