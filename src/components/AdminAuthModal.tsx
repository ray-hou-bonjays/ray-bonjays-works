import React, { useEffect, useState } from 'react';
import { AlertCircle, Delete, Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import { ADMIN_PASSCODE } from '../data/mockKioskData';

interface AdminAuthModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState(false);

  // Reset password visibility and input whenever modal mounts/unmounts
  useEffect(() => {
    return () => {
      setShowPin(false);
      setPin('');
    };
  }, []);

  const handleClose = () => {
    setShowPin(false);
    setPin('');
    setError(false);
    onClose();
  };

  const handleDigit = (d: string) => {
    setError(false);
    if (pin.length < 6) {
      setPin((prev) => prev + d);
    }
  };

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin === ADMIN_PASSCODE) {
      setShowPin(false);
      setPin('');
      onSuccess();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-10">
      <form
        onSubmit={handleVerify}
        className="w-[680px] bg-white border border-slate-200 rounded-3xl p-10 shadow-2xl text-slate-900 flex flex-col gap-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-[30px] font-extrabold text-slate-900 leading-tight">
                維運管理介面密碼驗證
              </h2>
              <p className="text-[19px] text-slate-500 mt-0.5">
                請輸入管理密碼以進入各硬體裝置單元測試
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="關閉"
            className="kiosk-touch-btn w-[64px] h-[64px] rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center active:bg-slate-200"
          >
            <X className="w-7 h-7" />
          </button>
        </div>

        {/* Masked PIN Display with Right-Side Eye Toggle */}
        <div>
          <div className="h-[88px] pl-6 pr-3 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center justify-between gap-4">
            <span className="text-[20px] font-bold text-slate-500 shrink-0">
              管理密碼
            </span>

            <div className="flex items-center gap-4">
              <span className="font-mono-tabular text-[38px] font-extrabold tracking-[0.35em] text-slate-900">
                {pin.length === 0
                  ? '----'
                  : showPin
                  ? pin
                  : '•'.repeat(pin.length)}
              </span>

              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? '隱藏密碼' : '顯示密碼'}
                className="kiosk-touch-btn w-[64px] h-[64px] rounded-xl bg-white border border-slate-300 text-slate-700 flex items-center justify-center active:bg-slate-200"
              >
                {showPin ? (
                  <EyeOff className="w-7 h-7 text-blue-600" />
                ) : (
                  <Eye className="w-7 h-7 text-slate-700" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-3 rounded-2xl bg-rose-50 border border-rose-300 px-5 py-3 flex items-center gap-3 text-[20px] font-bold text-rose-700">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <span>管理密碼錯誤，請重新輸入</span>
            </div>
          )}
        </div>

        {/* Numeric Touch Keypad */}
        <div className="grid grid-cols-3 gap-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="kiosk-touch-btn h-[76px] rounded-2xl bg-slate-100 border border-slate-200 font-mono-tabular text-[32px] font-bold text-slate-900 active:bg-blue-600 active:text-white"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError(false);
            }}
            className="kiosk-touch-btn h-[76px] rounded-2xl bg-slate-200 text-[22px] font-bold text-slate-800 active:bg-slate-300"
          >
            清除
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="kiosk-touch-btn h-[76px] rounded-2xl bg-slate-100 border border-slate-200 font-mono-tabular text-[32px] font-bold text-slate-900 active:bg-blue-600 active:text-white"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => {
              setPin((p) => p.slice(0, -1));
              setError(false);
            }}
            className="kiosk-touch-btn h-[76px] rounded-2xl bg-slate-200 text-slate-800 flex items-center justify-center gap-2 text-[22px] font-bold active:bg-slate-300"
          >
            <Delete className="w-6 h-6" />
            <span>退回</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="kiosk-touch-btn h-[80px] rounded-2xl bg-slate-200 text-slate-800 text-[23px] font-bold active:bg-slate-300"
          >
            取消離開
          </button>

          <button
            type="submit"
            className="kiosk-touch-btn h-[80px] rounded-2xl bg-blue-600 text-white text-[24px] font-bold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/25 active:bg-blue-700"
          >
            <ShieldCheck className="w-7 h-7" />
            <span>進入單元測試</span>
          </button>
        </div>
      </form>
    </div>
  );
};
