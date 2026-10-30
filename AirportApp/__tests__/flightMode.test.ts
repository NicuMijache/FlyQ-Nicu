import flightsJson from '../src/data/flights.json';
import { useFlightMode } from '../src/store/flightMode';
import type { Flight } from '../src/types';

// Tracker-ul mock emite la 500 ms; store-ul trebuie să dea UI-ului cel mult o poziție pe secundă
// (plus imediat la prima poziție), ca ecranul Zbor să nu se re-randeze de 2 ori pe secundă.
const flight = (flightsJson as unknown as { flights: Flight[] }).flights[0]!;

describe('flightMode: poziția ajunge în UI cel mult o dată pe secundă', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-31T08:00:00Z'));
  });
  afterEach(() => {
    useFlightMode.getState().backToGround();
    jest.useRealTimers();
  });

  it('prima poziție vine imediat, apoi ~1 pe secundă', () => {
    const seen: number[] = [];
    const unsub = useFlightMode.subscribe(s => {
      if (s.position) seen.push(Date.now());
    });
    useFlightMode.getState().takeOff(flight);
    expect(useFlightMode.getState().phase).toBe('inAir');
    expect(seen.length).toBe(1);

    jest.advanceTimersByTime(5000); // 10 tick-uri ale tracker-ului
    unsub();
    expect(seen.length).toBeGreaterThanOrEqual(5);
    expect(seen.length).toBeLessThanOrEqual(6);
    for (let i = 1; i < seen.length; i++) expect(seen[i]! - seen[i - 1]!).toBeGreaterThanOrEqual(1000);
  });

  it('la sol nu mai vin poziții', () => {
    useFlightMode.getState().takeOff(flight);
    useFlightMode.getState().backToGround();
    jest.advanceTimersByTime(3000);
    expect(useFlightMode.getState().position).toBeNull();
    expect(useFlightMode.getState().phase).toBe('ground');
  });
});
