import React, { useState } from 'react';
import { Delete, Eraser, SearchCheck, Ticket, X } from 'lucide-react';
import { SAMPLE_TICKETS } from '../data/mockKioskData';
import { TicketData } from '../types/kiosk';

interface ManualEntryModalProps {
  onVerifyTicket: (ticket: TicketData) => void;
  onClose: () => void;
}

const ROW_NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const ROW_TOP = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const ROW_MID = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '-'];
const ROW_BOT = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

export const ManualEntryModal: React.FC<ManualEntryModalProps> = ({
  onVerifyTicket,
  onClose,
}) => {
  const [ticketCode, setTicketCode] = useState('');

  const handleAppendChar = (char: string) => {
    if (ticketCode.length < 20) {
      setTicketCode((prev) => prev + char);
    }
  };

  const handleBackspace = () => {
    setTicketCode((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setTicketCode('');
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = ticketCode.trim().toUpperCase();
    if (!cleaned) return;

    const found = SAMPLE_TICKETS.find(
      (t) =>
        t.code.toUpperCase() === cleaned ||
        (cleaned.length === 4 && t.last4 === cleaned)
    );

    if (found) {
      onVerifyTicket({ ...found, channel: 'TixFun' });
    } else {
      onVerifyTicket({
        code: cleaned,
        last4: cleaned.slice(-4).padStart(4, '0'),
        channel: 'TixFun',
        ticketTypeZh: '查無此票券編號',
        ticketTypeEn: 'Unregistered Ticket Code',
        seatZh: '-',
        seatEn: '-',
        sessionId: 'unknown',
        sessionLabelZh: '查無此票號',
        sessionLabelEn: 'Ticket Not Found',
        scenario: 'not-found',
      });
    }
    onClose();
  };

  return (
    <div className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-10">
      <form
        onSubmit={handleSubmit}
        className="w-[1560px] bg-white border border-slate-200 rounded-3xl p-10 shadow-2xl text-slate-900 flex flex-col gap-6"
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
              <Ticket className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-[32px] font-extrabold text-slate-900 leading-tight">
                手動輸入 TixFun 票號驗票
              </h2>
              <p className="text-[20px] text-slate-500 mt-0.5">
                請使用下方英數鍵盤輸入完整票號或末 4 碼，完成後點擊「確認驗票」
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="kiosk-touch-btn w-[68px] h-[68px] rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center active:bg-slate-200"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* Ticket Number Input Row */}
        <div className="grid grid-cols-12 gap-5 items-center">
          <div className="col-span-8">
            <input
              type="text"
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
              placeholder="請輸入 TixFun 票券號碼（如 TF2611290101）"
              className="w-full h-[88px] px-7 rounded-2xl bg-slate-50 border-2 border-slate-300 font-mono-tabular text-[34px] font-extrabold tracking-widest text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="kiosk-touch-btn col-span-2 h-[88px] rounded-2xl bg-slate-200 text-slate-800 text-[24px] font-bold active:bg-slate-300"
          >
            取消
          </button>

          <button
            type="submit"
            disabled={!ticketCode.trim()}
            className="kiosk-touch-btn col-span-2 h-[88px] rounded-2xl bg-blue-600 text-white text-[25px] font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-blue-600/25 disabled:bg-slate-300 active:bg-blue-700"
          >
            <SearchCheck className="w-7 h-7" />
            <span>確認驗票</span>
          </button>
        </div>

        {/* Full Alphanumeric Touch Keyboard */}
        <div className="flex flex-col gap-3.5 pt-2">
          <div className="grid grid-cols-10 gap-3">
            {ROW_NUMBERS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleAppendChar(ch)}
                className="kiosk-touch-btn h-[78px] rounded-2xl bg-slate-100 border border-slate-300 font-mono-tabular text-[32px] font-extrabold text-slate-900 active:bg-blue-600 active:text-white active:border-blue-600"
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-10 gap-3">
            {ROW_TOP.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleAppendChar(ch)}
                className="kiosk-touch-btn h-[78px] rounded-2xl bg-slate-50 border border-slate-300 font-mono-tabular text-[30px] font-bold text-slate-900 active:bg-blue-600 active:text-white active:border-blue-600"
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-10 gap-3">
            {ROW_MID.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleAppendChar(ch)}
                className="kiosk-touch-btn h-[78px] rounded-2xl bg-slate-50 border border-slate-300 font-mono-tabular text-[30px] font-bold text-slate-900 active:bg-blue-600 active:text-white active:border-blue-600"
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-11 gap-3">
            {ROW_BOT.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handleAppendChar(ch)}
                className="kiosk-touch-btn h-[78px] rounded-2xl bg-slate-50 border border-slate-300 font-mono-tabular text-[30px] font-bold text-slate-900 active:bg-blue-600 active:text-white active:border-blue-600"
              >
                {ch}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              className="kiosk-touch-btn col-span-2 h-[78px] rounded-2xl bg-slate-200 border border-slate-300 text-[22px] font-bold text-slate-800 flex items-center justify-center gap-2 active:bg-slate-300"
            >
              <Eraser className="w-6 h-6" />
              <span>清除</span>
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              className="kiosk-touch-btn col-span-2 h-[78px] rounded-2xl bg-slate-800 text-white text-[22px] font-bold flex items-center justify-center gap-2 active:bg-slate-900"
            >
              <Delete className="w-7 h-7" />
              <span>退格</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
