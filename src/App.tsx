import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarClock, QrCode } from 'lucide-react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminUnitTestView } from './components/AdminUnitTestView';
import { IdleModal } from './components/IdleModal';
import { ManualEntryModal } from './components/ManualEntryModal';
import { ScannerModule } from './components/ScannerModule';
import { KIOSK_EVENTS } from './data/mockKioskData';
import {
  EventSession,
  KioskEvent,
  KioskStage,
  ScanOutcome,
  TicketData,
} from './types/kiosk';

const STAGE_WIDTH = 1920;
const STAGE_HEIGHT = 1080;
const IDLE_TIMEOUT_SECONDS = 45;
const IDLE_WARNING_THRESHOLD = 15;

export default function App() {
  // Responsive JS auto-scale for 1920x1080 Full HD Kiosk Stage
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const sw = window.innerWidth / STAGE_WIDTH;
      const sh = window.innerHeight / STAGE_HEIGHT;
      setScale(Math.min(sw, sh));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Core Kiosk State (Traditional Chinese only, Scanner Home)
  const [stage, setStage] = useState<KioskStage>('kiosk');
  const [adminAuthOpen, setAdminAuthOpen] = useState<boolean>(false);
  const [manualModalOpen, setManualModalOpen] = useState<boolean>(false);

  // Hidden 5-tap Admin Hotkey on Top-Left TixFun Icon
  const [secretTapCount, setSecretTapCount] = useState(0);
  const tapResetTimer = useRef<number | null>(null);

  const [activeEvent, setActiveEvent] = useState<KioskEvent>(KIOSK_EVENTS[0]);
  const [activeSession, setActiveSession] = useState<EventSession>(
    KIOSK_EVENTS[0].sessions[0]
  );

  const [countdownSeconds, setCountdownSeconds] = useState<number>(
    KIOSK_EVENTS[0].countdownSeconds
  );
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [scanOutcome, setScanOutcome] = useState<ScanOutcome>({ state: 'idle' });

  // 45-Second Inactivity Auto-Reset when showing Manual Modal or Non-Idle Result
  const [idleSecondsLeft, setIdleSecondsLeft] = useState<number>(IDLE_TIMEOUT_SECONDS);
  const [idleModalOpen, setIdleModalOpen] = useState<boolean>(false);

  const isHomeIdle =
    stage === 'kiosk' && !manualModalOpen && scanOutcome.state === 'idle';

  const resetToScannerHome = useCallback(() => {
    setStage('kiosk');
    setManualModalOpen(false);
    setScanOutcome({ state: 'idle' });
    setIdleModalOpen(false);
    setAdminAuthOpen(false);
    setIdleSecondsLeft(IDLE_TIMEOUT_SECONDS);
  }, []);

  const resetIdleTimer = useCallback(() => {
    setIdleSecondsLeft(IDLE_TIMEOUT_SECONDS);
    setIdleModalOpen(false);
  }, []);

  // Hidden keyboard hot key: Ctrl+Shift+A or Alt+M
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        stage === 'kiosk' &&
        ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') ||
          (e.altKey && e.key.toLowerCase() === 'm'))
      ) {
        e.preventDefault();
        setAdminAuthOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage]);

  // Listen for user interaction when away from the default ready state
  useEffect(() => {
    if (isHomeIdle || stage !== 'kiosk') return;
    const handleActivity = () => {
      if (!idleModalOpen) {
        setIdleSecondsLeft(IDLE_TIMEOUT_SECONDS);
      }
    };
    window.addEventListener('pointerdown', handleActivity);
    window.addEventListener('keydown', handleActivity);
    return () => {
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [isHomeIdle, stage, idleModalOpen]);

  // Tick idle timer + showtime countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));

      if (stage === 'kiosk' && !isHomeIdle && !adminAuthOpen) {
        setIdleSecondsLeft((prev) => {
          const next = prev - 1;
          if (next <= IDLE_WARNING_THRESHOLD && next > 0) {
            setIdleModalOpen(true);
          }
          if (next <= 0) {
            resetToScannerHome();
            return IDLE_TIMEOUT_SECONDS;
          }
          return next;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, isHomeIdle, adminAuthOpen, resetToScannerHome]);

  const handleTixFunIconTap = () => {
    if (tapResetTimer.current) {
      window.clearTimeout(tapResetTimer.current);
    }
    const next = secretTapCount + 1;
    if (next >= 5) {
      setSecretTapCount(0);
      setAdminAuthOpen(true);
      return;
    }
    setSecretTapCount(next);
    tapResetTimer.current = window.setTimeout(() => {
      setSecretTapCount(0);
    }, 2400);
  };

  const formatCountdown = (sec: number) => {
    const h = Math.floor(sec / 3600)
      .toString()
      .padStart(2, '0');
    const m = Math.floor((sec % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const getCurrentTimeString = () =>
    new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  // Evaluate Ticket -> Updates Right Result Panel
  const evaluateTicket = (ticket: TicketData) => {
    resetIdleTimer();

    if (ticket.scenario === 'valid-general') {
      const now = getCurrentTimeString();
      setScanOutcome({
        state: 'success',
        ticket,
        redeemedAt: now,
        autoOffline: isOfflineMode,
      });
      return;
    }

    if (ticket.scenario === 'concession-pending') {
      setScanOutcome({ state: 'concession-staff-redirect', ticket });
      return;
    }

    if (ticket.scenario === 'already-used') {
      setScanOutcome({
        state: 'failed',
        ticket,
        reasonCode: 'used',
        reasonZh: '此 TixFun 票券已使用（重複進場）',
        reasonEn: 'TixFun Ticket Already Used',
      });
      return;
    }

    if (ticket.scenario === 'wrong-session') {
      setScanOutcome({
        state: 'failed',
        ticket,
        reasonCode: 'wrong-session',
        reasonZh: '場次／時段不符',
        reasonEn: 'Session Mismatch',
      });
      return;
    }

    setScanOutcome({
      state: 'failed',
      ticket,
      reasonCode: 'not-found',
      reasonZh: '查無 TixFun 票券資料',
      reasonEn: 'TixFun Ticket Not Found',
    });
  };

  const handleSimulateException = (type: 'unreadable' | 'unrelated-qr') => {
    resetIdleTimer();
    if (type === 'unreadable') {
      setScanOutcome({
        state: 'exception',
        exceptionType: 'unreadable',
        rawCode: 'ERR-BARCODE-GLARE',
        titleZh: '條碼反光或污損無法讀取',
        titleEn: 'Barcode Unreadable',
        detailZh: '請調高手機螢幕亮度或微調角度後重新驗票。',
        detailEn: 'Adjust screen brightness or angle and re-scan.',
      });
    } else {
      setScanOutcome({
        state: 'exception',
        exceptionType: 'unrelated-qr',
        rawCode: 'https://promo.example.com/menu',
        titleZh: '非 TixFun 活動票券條碼',
        titleEn: 'Unsupported QR Code',
        detailZh: '偵測到非本場館票券之外部網址條碼，已安全攔截，請重新驗票。',
        detailEn: 'External URL blocked safely.',
      });
    }
  };

  const handleAdminChangeEvent = (evt: KioskEvent) => {
    const firstActive =
      evt.sessions.find((s) => s.openForInspection) || evt.sessions[0];
    setActiveEvent(evt);
    setActiveSession(firstActive);
    setCountdownSeconds(evt.countdownSeconds);
    setScanOutcome({ state: 'idle' });
  };

  return (
    <div className="w-screen h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Fixed 1920x1080 Full HD Landscape Kiosk Stage */}
      <div
        style={{
          width: `${STAGE_WIDTH}px`,
          height: `${STAGE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 overflow-hidden bg-[#F4F6F9] shadow-2xl"
      >
        {stage === 'kiosk' && (
          <div className="w-full h-full flex flex-col justify-between bg-[#F4F6F9] text-slate-900">
            {/* Persistent Top HUD: TixFun 立柱驗票系統 (Icon 5-tap -> Admin) */}
            <header className="h-[96px] px-10 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4 pr-6 border-r border-slate-200">
                  <button
                    type="button"
                    onClick={handleTixFunIconTap}
                    aria-label="TixFun 立柱驗票系統"
                    className="relative w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white focus:outline-none active:scale-95 transition-transform"
                  >
                    <QrCode className="w-8 h-8" />
                    {secretTapCount >= 2 && (
                      <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 font-mono-tabular text-[12px] font-bold text-blue-600">
                        {`${secretTapCount}/5`}
                      </span>
                    )}
                  </button>
                  <span className="text-[28px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                    TixFun 立柱驗票系統
                  </span>
                </div>

                <div>
                  <div className="text-[24px] font-extrabold text-slate-900 leading-tight">
                    {activeEvent.titleZh}
                  </div>
                  <div className="text-[18px] text-slate-500 mt-0.5 flex items-center gap-3">
                    <span className="font-mono-tabular">{activeEvent.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSession.labelZh}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="px-6 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-3">
                  <CalendarClock className="w-6 h-6 text-blue-600" />
                  <div className="text-right">
                    <div className="text-[15px] text-slate-500 leading-none">
                      距本場開始時間
                    </div>
                    <div className="font-mono-tabular text-[24px] font-extrabold text-slate-900 leading-none mt-1">
                      {formatCountdown(countdownSeconds)}
                    </div>
                  </div>
                </div>
              </div>
            </header>

            {/* Center Golden Ratio Canvas (Left Scanner + Right Results) */}
            <main className="flex-1 px-10 py-8 overflow-hidden">
              <ScannerModule
                isOfflineMode={isOfflineMode}
                onToggleOfflineMode={() => setIsOfflineMode((p) => !p)}
                outcome={scanOutcome}
                onScanTicket={evaluateTicket}
                onSimulateException={handleSimulateException}
                onOpenManualModal={() => {
                  resetIdleTimer();
                  setManualModalOpen(true);
                }}
                onResetScan={resetToScannerHome}
              />
            </main>
          </div>
        )}

        {stage === 'admin-tests' && (
          <AdminUnitTestView
            activeEvent={activeEvent}
            isOfflineMode={isOfflineMode}
            onChangeEvent={handleAdminChangeEvent}
            onToggleOfflineMode={() => setIsOfflineMode((p) => !p)}
            onExitToHome={resetToScannerHome}
          />
        )}

        {/* First-Page Popup: Alphanumeric Keyboard Manual Entry Modal */}
        {manualModalOpen && stage === 'kiosk' && (
          <ManualEntryModal
            onVerifyTicket={evaluateTicket}
            onClose={() => setManualModalOpen(false)}
          />
        )}

        {/* Hidden Admin Password Modal */}
        {adminAuthOpen && stage === 'kiosk' && (
          <AdminAuthModal
            onSuccess={() => {
              setAdminAuthOpen(false);
              setStage('admin-tests');
            }}
            onClose={() => setAdminAuthOpen(false)}
          />
        )}

        {/* 45-Second Inactivity Auto-Reset Modal */}
        {idleModalOpen && stage === 'kiosk' && (
          <IdleModal
            lang="zh"
            secondsLeft={idleSecondsLeft}
            onContinue={resetIdleTimer}
            onResetToScannerHome={resetToScannerHome}
          />
        )}
      </div>
    </div>
  );
}
