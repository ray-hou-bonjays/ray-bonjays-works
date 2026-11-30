export type Lang = 'zh' | 'en';

export type KioskStage = 'kiosk' | 'admin-tests';

export type WorkspaceTab = 'scanner' | 'lookup';

export interface EventSession {
  id: string;
  time: string;
  labelZh: string;
  labelEn: string;
  expectedCount: number;
  checkedCount: number;
  openForInspection: boolean;
}

export interface KioskEvent {
  id: string;
  titleZh: string;
  titleEn: string;
  venueZh: string;
  venueEn: string;
  gateZone: string;
  date: string;
  countdownSeconds: number;
  concessionRuleZh: string;
  concessionRuleEn: string;
  sessions: EventSession[];
}

export type TicketScenarioStatus =
  | 'valid-general'
  | 'concession-pending'
  | 'already-used'
  | 'wrong-session'
  | 'not-found'
  | 'unrelated-qr';

export type TicketChannel = 'TixFun';

export interface TicketData {
  code: string;
  last4: string;
  channel: TicketChannel;
  ticketTypeZh: string;
  ticketTypeEn: string;
  seatZh: string;
  seatEn: string;
  sessionId: string;
  sessionLabelZh: string;
  sessionLabelEn: string;
  scenario: TicketScenarioStatus;
  firstScanTime?: string;
  firstScanGate?: string;
  requiredDocZh?: string;
  requiredDocEn?: string;
}

export type ScanOutcome =
  | { state: 'idle' }
  | { state: 'concession-staff-redirect'; ticket: TicketData }
  | { state: 'success'; ticket: TicketData; redeemedAt: string; autoOffline?: boolean }
  | {
      state: 'failed';
      ticket: TicketData;
      reasonCode: 'used' | 'wrong-session' | 'not-found' | 'concession-rejected';
      reasonZh: string;
      reasonEn: string;
    }
  | {
      state: 'exception';
      exceptionType: 'unreadable' | 'unrelated-qr' | 'network-timeout';
      rawCode: string;
      titleZh: string;
      titleEn: string;
      detailZh: string;
      detailEn: string;
    };

export type UnitTestStatus = 'idle' | 'running' | 'pass' | 'fail';

export interface DeviceAssertion {
  id: string;
  labelZh: string;
  labelEn: string;
  passed: boolean | null;
}

export interface DeviceUnitTest {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  model: string;
  status: UnitTestStatus;
  latencyMs: number | null;
  lastRunAt: string | null;
  simulateFault: boolean;
  assertions: DeviceAssertion[];
}
