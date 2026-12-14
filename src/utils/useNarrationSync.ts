import { useEffect, useState } from 'react';
import { NarrationStatus } from '../types/museum';
import { museumAudio } from './museumAudio';

export function useNarrationSync(): {
  activeCueId: string | null;
  narrationStatus: NarrationStatus;
  isPaused: boolean;
} {
  const [state, setState] = useState<{
    cueId: string | null;
    status: NarrationStatus;
  }>({ cueId: null, status: 'idle' });

  useEffect(() => {
    return museumAudio.subscribeSync((next) => {
      setState(next);
    });
  }, []);

  return {
    activeCueId: state.cueId,
    narrationStatus: state.status,
    isPaused: state.status === 'paused',
  };
}
