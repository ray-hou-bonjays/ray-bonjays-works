import React from 'react';
import { Clock, Home, RotateCcw } from 'lucide-react';
import { Lang } from '../types/kiosk';

interface IdleModalProps {
  lang: Lang;
  secondsLeft: number;
  onContinue: () => void;
  onResetToScannerHome: () => void;
}

export const IdleModal: React.FC<IdleModalProps> = ({
  lang,
  secondsLeft,
  onContinue,
  onResetToScannerHome,
}) => {
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-12">
      <div className="w-[820px] bg-white rounded-3xl p-12 shadow-2xl border border-slate-200 text-center flex flex-col items-center">
        <div className="w-24 h-24 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6">
          <Clock className="w-12 h-12" />
        </div>

        <h2 className="text-[42px] font-extrabold text-slate-900 tracking-tight mb-3">
          {lang === 'zh'
            ? '操作逾時提醒 · 即將返回掃描首頁'
            : 'Inactivity Detected · Returning to Scanner'}
        </h2>
        <p className="text-[24px] text-slate-600 leading-relaxed max-w-2xl mb-8">
          {lang === 'zh'
            ? '無操作達 45 秒後將自動清除畫面並返回掃描區，以供下一位觀眾使用。'
            : 'Inactive sessions reset back to the scanner home screen after 45 seconds.'}
        </p>

        <div className="font-mono-tabular text-[72px] font-extrabold text-blue-600 leading-none mb-10">
          {secondsLeft}s
        </div>

        <div className="grid grid-cols-2 gap-6 w-full">
          <button
            type="button"
            onClick={onResetToScannerHome}
            className="kiosk-touch-btn h-[84px] rounded-2xl bg-slate-100 border border-slate-300 text-slate-800 text-[24px] font-bold flex items-center justify-center gap-3 active:bg-slate-200"
          >
            <Home className="w-7 h-7" />
            <span>{lang === 'zh' ? '立即返回掃描首頁' : 'Return to Scanner'}</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="kiosk-touch-btn h-[84px] rounded-2xl bg-blue-600 text-white text-[26px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
          >
            <RotateCcw className="w-7 h-7" />
            <span>{lang === 'zh' ? '繼續操作 / Continue' : 'Continue / 繼續操作'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
