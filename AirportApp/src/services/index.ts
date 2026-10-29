// Singurul loc unde se aleg implementările serviciilor. UI-ul importă doar de aici
// și folosește interfețele din ./types — pentru o implementare reală, schimbi linia corespunzătoare.
import { MockAssistantService } from './mock/MockAssistantService';
import { MockBarcodeScannerService } from './mock/MockBarcodeScannerService';
import { MockClockService } from './mock/MockClockService';
import { MockFlightDataService } from './mock/MockFlightDataService';
import { MockFlightTrackerService } from './mock/MockFlightTrackerService';
import { MockIndoorPositionService } from './mock/MockIndoorPositionService';
import { MockTerminalService } from './mock/MockTerminalService';
import type {
  AssistantService,
  BarcodeScannerService,
  ClockService,
  FlightDataService,
  FlightTrackerService,
  IndoorPositionService,
  TerminalService,
} from './types';

export const clock: ClockService = new MockClockService();
export const flightData: FlightDataService = new MockFlightDataService();
export const terminalService: TerminalService = new MockTerminalService();
export const barcodeScanner: BarcodeScannerService = new MockBarcodeScannerService();
export const indoorPosition: IndoorPositionService = new MockIndoorPositionService();
export const flightTracker: FlightTrackerService = new MockFlightTrackerService();
export const assistant: AssistantService = new MockAssistantService();

export type * from './types';
