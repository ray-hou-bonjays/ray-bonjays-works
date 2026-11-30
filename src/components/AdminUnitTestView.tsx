import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  LogOut,
  Play,
  RotateCcw,
  ShieldAlert,
  WifiOff,
  Wrench,
  XCircle,
} from 'lucide-react';
import { INITIAL_UNIT_TESTS, KIOSK_EVENTS } from '../data/mockKioskData';
import { DeviceUnitTest, KioskEvent } from '../types/kiosk';

interface AdminUnitTestViewProps {
  activeEvent: KioskEvent;
  isOfflineMode: boolean;
  onChangeEvent: (evt: KioskEvent) => void;
  onToggleOfflineMode: () => void;
  onExitToHome: () => void;
}

export const AdminUnitTestView: React.FC<AdminUnitTestViewProps> = ({
  activeEvent,
  isOfflineMode,
  onChangeEvent,
  onToggleOfflineMode,
  onExitToHome,
}) => {
  const [tests, setTests] = useState<DeviceUnitTest[]>(INITIAL_UNIT_TESTS);
  const [runningAll, setRunningAll] = useState(false);

  const nowTime = () =>
    new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  const runSingleTest = (testId: string) => {
    setTests((prev) =>
      prev.map((t) =>
        t.id === testId
          ? {
              ...t,
              status: 'running',
              assertions: t.assertions.map((a) => ({ ...a, passed: null })),
            }
          : t
      )
    );

    const delay = 450 + Math.floor(Math.random() * 450);
    window.setTimeout(() => {
      setTests((prev) =>
        prev.map((t) => {
          if (t.id !== testId) return t;
          const failLast = t.simulateFault;
          return {
            ...t,
            status: failLast ? 'fail' : 'pass',
            latencyMs: failLast ? 999 : 18 + Math.floor(Math.random() * 42),
            lastRunAt: nowTime(),
            assertions: t.assertions.map((a, idx) => ({
              ...a,
              passed: failLast && idx === t.assertions.length - 1 ? false : true,
            })),
          };
        })
      );
    }, delay);
  };

  const runAllTests = () => {
    setRunningAll(true);
    tests.forEach((t, idx) => {
      window.setTimeout(() => {
        runSingleTest(t.id);
        if (idx === tests.length - 1) {
          window.setTimeout(() => setRunningAll(false), 900);
        }
      }, idx * 180);
    });
  };

  const toggleFaultSim = (testId: string) => {
    setTests((prev) =>
      prev.map((t) =>
        t.id === testId ? { ...t, simulateFault: !t.simulateFault } : t
      )
    );
  };

  const resetAllTests = () => {
    setTests(INITIAL_UNIT_TESTS);
  };

  const passCount = tests.filter((t) => t.status === 'pass').length;
  const failCount = tests.filter((t) => t.status === 'fail').length;
  const completedLatencies = tests
    .map((t) => t.latencyMs)
    .filter((v): v is number => v !== null && v < 900);
  const avgLatency =
    completedLatencies.length > 0
      ? Math.round(
          completedLatencies.reduce((a, b) => a + b, 0) /
            completedLatencies.length
        )
      : 0;

  return (
    <div className="w-full h-full bg-slate-950 text-white flex flex-col justify-between p-10">
      {/* Top Admin Header */}
      <header className="flex items-center justify-between pb-6 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center">
            <Wrench className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="text-[34px] font-extrabold tracking-tight leading-none">
              TixFun 立柱硬體裝置簡易單元測試介面
            </div>
            <div className="text-[19px] text-slate-400 mt-1.5">
              隱藏管理後台 · 終端機台 KIOSK-01 · 出廠與現場裝置點檢
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
            {KIOSK_EVENTS.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => onChangeEvent(evt)}
                className={`kiosk-touch-btn min-h-[64px] px-5 rounded-xl text-[18px] font-bold ${
                  activeEvent.id === evt.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 active:bg-slate-800'
                }`}
              >
                {evt.titleZh.slice(0, 8)}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleOfflineMode}
            className={`kiosk-touch-btn h-[72px] px-5 rounded-2xl border text-[19px] font-bold flex items-center gap-2.5 ${
              isOfflineMode
                ? 'bg-amber-600 border-amber-500 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-200 active:bg-slate-800'
            }`}
          >
            <WifiOff className="w-6 h-6" />
            <span>{isOfflineMode ? '斷網備援: 開' : '線上同步: 開'}</span>
          </button>

          <button
            type="button"
            onClick={onExitToHome}
            className="kiosk-touch-btn h-[72px] px-7 rounded-2xl bg-rose-600 text-white text-[21px] font-bold flex items-center gap-3 active:bg-rose-700"
          >
            <LogOut className="w-6 h-6" />
            <span>鎖定並返回掃描首頁</span>
          </button>
        </div>
      </header>

      {/* Summary & Batch Action Bar */}
      <div className="flex items-center justify-between py-5 shrink-0">
        <div className="flex items-center gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-7 py-4 flex items-center gap-4">
            <Cpu className="w-7 h-7 text-blue-400" />
            <div>
              <div className="text-[16px] text-slate-400">納管硬體單元</div>
              <div className="font-mono-tabular text-[28px] font-extrabold">
                {tests.length}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-7 py-4">
            <div className="text-[16px] text-slate-400">測試通過 (PASS)</div>
            <div className="font-mono-tabular text-[28px] font-extrabold text-emerald-400">
              {passCount}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-7 py-4">
            <div className="text-[16px] text-slate-400">異常失敗 (FAIL)</div>
            <div className="font-mono-tabular text-[28px] font-extrabold text-rose-400">
              {failCount}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-7 py-4">
            <div className="text-[16px] text-slate-400">平均響應延遲</div>
            <div className="font-mono-tabular text-[28px] font-extrabold text-blue-400">
              {avgLatency > 0 ? `${avgLatency} ms` : '--'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={resetAllTests}
            className="kiosk-touch-btn h-[76px] px-7 rounded-2xl bg-slate-800 border border-slate-700 text-slate-200 text-[22px] font-bold flex items-center gap-3 active:bg-slate-700"
          >
            <RotateCcw className="w-6 h-6" />
            <span>重置狀態</span>
          </button>

          <button
            type="button"
            onClick={runAllTests}
            disabled={runningAll}
            className="kiosk-touch-btn h-[76px] px-10 rounded-2xl bg-blue-600 text-white text-[24px] font-bold flex items-center gap-3 shadow-lg shadow-blue-600/30 active:bg-blue-500"
          >
            <Play className="w-7 h-7" />
            <span>
              {runningAll ? '全裝置測試執行中...' : '一鍵執行全部單元測試'}
            </span>
          </button>
        </div>
      </div>

      {/* 3x2 Grid of 6 Hardware Device Unit Tests */}
      <div className="grid grid-cols-3 grid-rows-2 gap-6 flex-1 min-h-0">
        {tests.map((test) => {
          const borderStyle =
            test.status === 'pass'
              ? 'border-emerald-500/60 bg-slate-900'
              : test.status === 'fail'
              ? 'border-rose-500/80 bg-slate-900'
              : test.status === 'running'
              ? 'border-blue-500 bg-slate-900'
              : 'border-slate-800 bg-slate-900/90';

          return (
            <div
              key={test.id}
              className={`rounded-3xl border-2 p-7 flex flex-col justify-between ${borderStyle}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="font-mono-tabular text-[17px] text-slate-400">
                      {test.code} · {test.model}
                    </div>
                    <h3 className="text-[25px] font-extrabold text-white mt-1 leading-snug">
                      {test.nameZh}
                    </h3>
                  </div>

                  <div className="shrink-0 text-right">
                    {test.status === 'idle' && (
                      <span className="font-mono-tabular text-[18px] font-bold text-slate-400">
                        IDLE
                      </span>
                    )}
                    {test.status === 'running' && (
                      <span className="font-mono-tabular text-[18px] font-bold text-blue-400">
                        TESTING...
                      </span>
                    )}
                    {test.status === 'pass' && (
                      <div className="flex items-center gap-1.5 text-emerald-400 font-mono-tabular text-[20px] font-extrabold">
                        <CheckCircle2 className="w-6 h-6" />
                        <span>PASS · {test.latencyMs}ms</span>
                      </div>
                    )}
                    {test.status === 'fail' && (
                      <div className="flex items-center gap-1.5 text-rose-400 font-mono-tabular text-[20px] font-extrabold">
                        <XCircle className="w-6 h-6" />
                        <span>FAIL</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="py-4 flex flex-col gap-2.5">
                  {test.assertions.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 text-[18px]"
                    >
                      <span
                        className={
                          a.passed === false
                            ? 'text-rose-300 font-semibold'
                            : a.passed === true
                            ? 'text-slate-200'
                            : 'text-slate-400'
                        }
                      >
                        {a.labelZh}
                      </span>
                      <span className="font-mono-tabular text-[16px] font-bold shrink-0">
                        {a.passed === null ? (
                          <span className="text-slate-500">[ -- ]</span>
                        ) : a.passed ? (
                          <span className="text-emerald-400">[ OK ]</span>
                        ) : (
                          <span className="text-rose-400">[ ERR ]</span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => toggleFaultSim(test.id)}
                  className={`kiosk-touch-btn col-span-5 h-[64px] px-3 rounded-2xl border text-[17px] font-bold flex items-center justify-center gap-2 ${
                    test.simulateFault
                      ? 'bg-amber-600/25 border-amber-500 text-amber-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300 active:bg-slate-700'
                  }`}
                >
                  {test.simulateFault ? (
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                  )}
                  <span>{test.simulateFault ? '已設故障注入' : '模擬異常'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => runSingleTest(test.id)}
                  disabled={test.status === 'running'}
                  className="kiosk-touch-btn col-span-7 h-[64px] px-4 rounded-2xl bg-blue-600 text-white text-[19px] font-bold flex items-center justify-center gap-2 active:bg-blue-500 disabled:bg-slate-700"
                >
                  <Play className="w-5 h-5" />
                  <span>
                    {test.status === 'running' ? '測試中...' : '執行單元測試'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
