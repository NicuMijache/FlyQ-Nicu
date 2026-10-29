import { create } from 'zustand';
import { flightTracker } from '../services';
import type { Flight, FlightPosition } from '../types';

export type FlightPhase = 'ground' | 'inAir' | 'landed';

// Starea modului avion nu se salvează: la repornirea aplicației începi din nou de la sol.
// Abonarea la tracker trăiește aici, ca zborul să continue când schimbi tab-ul.
interface FlightModeState {
  phase: FlightPhase;
  position: FlightPosition | null;
  takeOff: (flight: Flight) => void;
  backToGround: () => void;
}

let unsubscribe: (() => void) | null = null;

export const useFlightMode = create<FlightModeState>(set => ({
  phase: 'ground',
  position: null,
  takeOff: flight => {
    unsubscribe?.();
    unsubscribe = flightTracker.subscribe(position => {
      set({ position });
      if (position.progress >= 1) {
        unsubscribe?.();
        unsubscribe = null;
        set({ phase: 'landed' });
      }
    });
    set({ phase: 'inAir', position: null });
    flightTracker.start(flight);
  },
  backToGround: () => {
    flightTracker.stop();
    unsubscribe?.();
    unsubscribe = null;
    set({ phase: 'ground', position: null });
  },
}));
