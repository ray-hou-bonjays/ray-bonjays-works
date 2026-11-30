import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  DoorOpen,
  Keyboard,
  QrCode,
  RefreshCw,
  ScanLine,
  UserCheck,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { SAMPLE_TICKETS } from '../data/mockKioskData';
import { ScanOutcome, TicketData } from '../types/kiosk';

interface ScannerModuleProps {
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
  outcome: ScanOutcome;
  onScanTicket: (ticket: TicketData) => void;
  onSimulateException: (type: 'unreadable' | 'unrelated-qr') => void;
  onOpenManualModal: () => void;
  onResetScan: () => void;
}

export const ScannerModule: React.FC<ScannerModuleProps> = ({
  isOfflineMode,
  onToggleOfflineMode,
  outcome,
  onScanTicket,
  onSimulateException,
  onOpenManualModal,
  onResetScan,
}) => {
  const triggerNotFound = () => {
    onScanTicket({
      code: 'TF9999990000',
      last4: '0000',
      channel: 'TixFun',
      ticketTypeZh: '查無此票號',
      ticketTypeEn: 'Ticket Not Found',
      seatZh: '-',
      seatEn: '-',
      sessionId: 'unknown',
      sessionLabelZh: '查無場次',
      sessionLabelEn: 'Unknown Session',
      scenario: 'not-found',
    });
  };

  return (
    <div className="w-full h-full grid grid-cols-[1.618fr_1fr] gap-8 items-stretch">
      {/* LEFT GOLDEN RATIO (61.8%): 掃描區 + 手動輸入按鈕 + 測試結果觸發按鈕 */}
      <div className="bg-white border border-slate-200 rounded-3xl p-9 flex flex-col justify-between">
        {/* Top Row: Clean Title + Online/Offline Backup Switch */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-[42px] font-extrabold text-slate-900 leading-tight tracking-tight">
            請將票券條碼對準掃描區
          </h1>

          <button
            type="button"
            onClick={onToggleOfflineMode}
            className={`kiosk-touch-btn min-h-[64px] px-5 rounded-2xl border-2 text-[19px] font-bold flex items-center gap-2.5 shrink-0 ${
              isOfflineMode
                ? 'bg-amber-50 border-amber-400 text-amber-900 active:bg-amber-100'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900 active:bg-emerald-100'
            }`}
          >
            {isOfflineMode ? (
              <>
                <WifiOff className="w-6 h-6 text-amber-600 shrink-0" />
                <span>斷網狀態 · 已啟用備援</span>
              </>
            ) : (
              <>
                <Wifi className="w-6 h-6 text-emerald-600 shrink-0" />
                <span>TixFun 正常連網</span>
              </>
            )}
          </button>
        </div>

        {/* Optical Scanner Viewport */}
        <div className="relative my-5 flex-1 min-h-[340px] rounded-3xl bg-slate-950 overflow-hidden flex flex-col items-center justify-center px-10 border-2 border-slate-800">
          <div className="relative w-[340px] h-[270px] flex items-center justify-center">
            <span className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl" />
            <span className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl" />
            <span className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl" />
            <span className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-blue-500 rounded-br-2xl" />

            <div className="absolute top-0 left-3 right-3 h-1.5 bg-blue-400 shadow-[0_0_20px_5px_rgba(59,130,246,0.75)] rounded-full animate-scan-sweep" />

            <div className="flex flex-col items-center text-center gap-4">
              <QrCode className="w-24 h-24 text-slate-200" />
              <span className="text-[24px] font-bold text-slate-100">
                光學條碼掃描視窗待命中
              </span>
            </div>
          </div>
        </div>

        {/* Lower Ergonomic Zone: Manual Input Button + Quick Result Test Row */}
        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={onOpenManualModal}
            className="kiosk-touch-btn w-full h-[84px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3.5 shadow-lg shadow-blue-600/20 active:bg-blue-700"
          >
            <Keyboard className="w-8 h-8" />
            <span>手動輸入票號（開啟英數鍵盤）</span>
          </button>

          {/* 6 Test Outcome Triggers -> Always Display Results in Right Panel */}
          <div className="grid grid-cols-6 gap-3">
            <button
              type="button"
              onClick={() => onScanTicket(SAMPLE_TICKETS[0])}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-emerald-100"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>驗票成功</span>
            </button>

            <button
              type="button"
              onClick={() => onScanTicket(SAMPLE_TICKETS[2])}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-amber-100"
            >
              <CreditCard className="w-5 h-5 text-amber-600 shrink-0" />
              <span>優惠票查驗</span>
            </button>

            <button
              type="button"
              onClick={() => onScanTicket(SAMPLE_TICKETS[4])}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-rose-100"
            >
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>失敗:已使用</span>
            </button>

            <button
              type="button"
              onClick={() => onScanTicket(SAMPLE_TICKETS[5])}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-rose-100"
            >
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>失敗:錯場次</span>
            </button>

            <button
              type="button"
              onClick={triggerNotFound}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-rose-100"
            >
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>失敗:查無票</span>
            </button>

            <button
              type="button"
              onClick={() => onSimulateException('unrelated-qr')}
              className="kiosk-touch-btn h-[64px] px-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-[17px] font-bold flex items-center justify-center gap-1.5 active:bg-amber-100"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>異常:無關QR</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT GOLDEN RATIO (38.2%): 顯示結果區 */}
      <div className="bg-white border border-slate-200 rounded-3xl p-9 flex flex-col justify-between">
        {/* IDLE / READY RESULT DISPLAY */}
        {outcome.state === 'idle' && (
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-slate-200">
                <h2 className="text-[32px] font-extrabold text-slate-900">
                  驗票結果顯示區
                </h2>
                <ScanLine className="w-8 h-8 text-blue-600" />
              </div>

              <div className="mt-10 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-300 p-10 flex flex-col items-center justify-center text-center min-h-[400px]">
                <div className="w-24 h-24 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                  <QrCode className="w-12 h-12" />
                </div>
                <div className="text-[30px] font-extrabold text-slate-900 mb-3">
                  等待掃描票券
                </div>
                <p className="text-[22px] text-slate-500 leading-relaxed max-w-md">
                  請將 TixFun 電子票券 QR Code 或紙本條碼對準左側掃描區，驗票結果將即時顯示於此處。
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-[20px] text-slate-600 flex items-center justify-between">
              <span>指定購票通路</span>
              <span className="font-extrabold text-blue-600 text-[24px]">
                TixFun
              </span>
            </div>
          </div>
        )}

        {/* SUCCESS RESULT */}
        {outcome.state === 'success' && (
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="rounded-3xl bg-emerald-600 text-white p-7 flex items-center gap-5 mb-6">
                <DoorOpen className="w-14 h-14 shrink-0" />
                <div>
                  <div className="text-[36px] font-extrabold leading-tight">
                    驗票成功 · 閘門已開啟
                  </div>
                  <div className="text-[20px] text-emerald-100 mt-1">
                    {outcome.autoOffline
                      ? '已透過本機離線快取備援核銷入場'
                      : '已完成 TixFun 核銷，請通過閘門入場'}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200 text-[21px] bg-slate-50 border border-slate-200 rounded-2xl px-6">
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">購票通路</span>
                  <span className="font-extrabold text-blue-600">TixFun</span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">票種</span>
                  <span className="font-bold text-slate-900">
                    {outcome.ticket.ticketTypeZh}
                  </span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">票號末碼</span>
                  <span className="font-mono-tabular font-extrabold text-slate-900">
                    ••••{outcome.ticket.last4}
                  </span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">座位資訊</span>
                  <span className="font-bold text-slate-900">
                    {outcome.ticket.seatZh}
                  </span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">開閘時間</span>
                  <span className="font-mono-tabular font-bold text-emerald-700">
                    {outcome.redeemedAt}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetScan}
              className="kiosk-touch-btn w-full h-[88px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
            >
              <RefreshCw className="w-7 h-7" />
              <span>下一位 / 重新驗票</span>
            </button>
          </div>
        )}

        {/* CONCESSION REDIRECT TO STAFFED LANE */}
        {outcome.state === 'concession-staff-redirect' && (
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="rounded-3xl bg-amber-500 text-white p-7 flex items-center gap-5 mb-6">
                <UserCheck className="w-14 h-14 shrink-0" />
                <div>
                  <div className="text-[32px] font-extrabold leading-tight">
                    優惠票種 · 請前往人工驗票
                  </div>
                  <div className="text-[19px] text-amber-50 mt-1">
                    請攜帶有效證件至人工驗票通道辦理入場
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200 text-[21px] bg-slate-50 border border-slate-200 rounded-2xl px-6 mb-5">
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">購票通路</span>
                  <span className="font-extrabold text-blue-600">TixFun</span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">票種分類</span>
                  <span className="font-bold text-slate-900">
                    {outcome.ticket.ticketTypeZh}
                  </span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">票號末碼</span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    ••••{outcome.ticket.last4}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-[20px] text-amber-900 leading-relaxed">
                敬老票、身障票及優待票須核對證件正本，請前往人工驗票通道由工作人員協助驗票。
              </div>
            </div>

            <button
              type="button"
              onClick={onResetScan}
              className="kiosk-touch-btn w-full h-[88px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
            >
              <RefreshCw className="w-7 h-7" />
              <span>重新驗票</span>
            </button>
          </div>
        )}

        {/* FAILED RESULT (SINGLE RE-SCAN BUTTON ONLY) */}
        {outcome.state === 'failed' && (
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="rounded-3xl bg-rose-600 text-white p-7 flex items-center gap-5 mb-6">
                <XCircle className="w-14 h-14 shrink-0" />
                <div>
                  <div className="text-[34px] font-extrabold leading-tight">
                    驗票失敗 · 拒絕入場
                  </div>
                  <div className="text-[20px] text-rose-100 mt-1">
                    {outcome.reasonZh}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-rose-200 text-[21px] bg-rose-50 border border-rose-200 rounded-2xl px-6 mb-5">
                <div className="py-4 flex items-center justify-between">
                  <span className="text-rose-700">購票通路</span>
                  <span className="font-extrabold text-slate-900">TixFun</span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-rose-700">票號末碼</span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    ••••{outcome.ticket.last4}
                  </span>
                </div>
                {outcome.reasonCode === 'used' ? (
                  <div className="py-4 flex items-center justify-between">
                    <span className="text-rose-700">首次進場時間</span>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      {outcome.ticket.firstScanTime || '18:32:10'} ·{' '}
                      {outcome.ticket.firstScanGate || 'KIOSK-A2'}
                    </span>
                  </div>
                ) : (
                  <div className="py-4 flex items-center justify-between">
                    <span className="text-rose-700">票券所屬場次</span>
                    <span className="font-bold text-slate-900">
                      {outcome.ticket.sessionLabelZh}
                    </span>
                  </div>
                )}
              </div>

              <p className="text-[20px] text-slate-600 leading-relaxed">
                {outcome.reasonCode === 'used'
                  ? '此 TixFun 票券已完成進場核銷，本自助閘門無法重複開啟。'
                  : outcome.reasonCode === 'wrong-session'
                  ? '本票券場次與目前開放進場場次不符，請依票面時間至對應場次入場。'
                  : '查無此 TixFun 有效票券號碼，請確認票券後重新驗票。'}
              </p>
            </div>

            <button
              type="button"
              onClick={onResetScan}
              className="kiosk-touch-btn w-full h-[88px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
            >
              <RefreshCw className="w-7 h-7" />
              <span>重新驗票</span>
            </button>
          </div>
        )}

        {/* EXCEPTION RESULT (SINGLE RE-SCAN BUTTON ONLY) */}
        {outcome.state === 'exception' && (
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="rounded-3xl bg-amber-600 text-white p-7 flex items-center gap-5 mb-6">
                <AlertOctagon className="w-14 h-14 shrink-0" />
                <div>
                  <div className="text-[32px] font-extrabold leading-tight">
                    {outcome.titleZh}
                  </div>
                  <div className="text-[19px] text-amber-100 mt-1">
                    {outcome.detailZh}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200 text-[21px] bg-slate-50 border border-slate-200 rounded-2xl px-6 mb-5">
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">購票通路</span>
                  <span className="font-extrabold text-blue-600">TixFun</span>
                </div>
                <div className="py-4 flex items-center justify-between">
                  <span className="text-slate-500">安全防護狀態</span>
                  <span className="font-bold text-slate-900">已攔截外部條碼</span>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-[20px] text-amber-900 leading-relaxed">
                非 TixFun 票券之外部網址條碼已自動安全攔截，請出示正確票券後重新驗票。
              </div>
            </div>

            <button
              type="button"
              onClick={onResetScan}
              className="kiosk-touch-btn w-full h-[88px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
            >
              <RefreshCw className="w-7 h-7" />
              <span>重新驗票</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
