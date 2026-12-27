import React, { useEffect, useState, useRef } from 'react';
import { Pause, Play, RotateCcw, X, ArrowUp, Maximize2, Volume2, VolumeX } from 'lucide-react';
import { soundService } from './sound';

export type TimerMode = 'closed' | 'expanded' | 'docked';

interface RestTimerProps {
  mode: TimerMode;
  initialSeconds: number;
  badge?: string;
  subtitle?: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  triggerKey: number; // increment to restart with fresh seconds
  onModeChange: (mode: TimerMode) => void;
  onClose: () => void;
  onToggleSound: () => void;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  mode,
  initialSeconds,
  badge = 'Descanso entre séries',
  subtitle = 'Respire fundo e prepare a próxima série',
  soundEnabled,
  vibrationEnabled,
  triggerKey,
  onModeChange,
  onClose,
  onToggleSound,
}) => {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const hasAlertedRef = useRef(false);

  // Reset countdown whenever a new trigger fires
  useEffect(() => {
    if (mode !== 'closed') {
      setTotalSeconds(initialSeconds);
      setSecondsLeft(initialSeconds);
      setIsPaused(false);
      hasAlertedRef.current = false;
    }
  }, [triggerKey, initialSeconds]);

  // Countdown tick
  useEffect(() => {
    if (mode === 'closed' || isPaused || secondsLeft <= 0) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!hasAlertedRef.current) {
            hasAlertedRef.current = true;
            if (soundEnabled) soundService.playTimerFinish();
            if (vibrationEnabled) soundService.vibrate();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mode, isPaused, secondsLeft, soundEnabled, vibrationEnabled]);

  if (mode === 'closed') return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent =
    totalSeconds > 0 ? Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100)) : 0;

  const handleAdjust = (delta: number) => {
    hasAlertedRef.current = false;
    setSecondsLeft((prev) => {
      const next = Math.max(5, prev + delta);
      if (next > totalSeconds) setTotalSeconds(next);
      return next;
    });
  };

  const handlePreset = (secs: number) => {
    hasAlertedRef.current = false;
    setTotalSeconds(secs);
    setSecondsLeft(secs);
    setIsPaused(false);
  };

  const handlePauseOrRestart = () => {
    if (secondsLeft <= 0) {
      hasAlertedRef.current = false;
      setSecondsLeft(totalSeconds);
      setIsPaused(false);
      return;
    }
    setIsPaused((p) => !p);
  };

  // ==========================================
  // STATE 2: STICKY TOP DOCK (away from bottom nav!)
  // ==========================================
  if (mode === 'docked') {
    return (
      <div
        className="sticky top-[68px] z-30 mb-4 rounded-2xl overflow-hidden shadow-md"
        style={{
          backgroundColor: secondsLeft === 0 ? 'var(--warm)' : 'var(--accent)',
          color: 'var(--accent-text)',
        }}
      >
        <div className="px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onModeChange('expanded')}
            className="tap-btn flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
          >
            <span className="text-2xl font-bold tabular tracking-tight leading-none">
              {formatTime(secondsLeft)}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold leading-tight truncate">
                {secondsLeft === 0 ? 'Descanso concluído!' : subtitle}
              </div>
              <div className="text-[11px] opacity-80 flex items-center gap-1 mt-0.5">
                <Maximize2 className="w-3 h-3" />
                <span>Toque para ampliar</span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => handleAdjust(15)}
              className="tap-btn px-2.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              +15s
            </button>
            <button
              type="button"
              onClick={handlePauseOrRestart}
              className="tap-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              aria-label={isPaused ? 'Retomar timer' : 'Pausar timer'}
            >
              {secondsLeft === 0 ? (
                <RotateCcw className="w-4 h-4" />
              ) : isPaused ? (
                <Play className="w-4 h-4 fill-current" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="tap-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
              aria-label="Fechar timer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="w-full h-1.5" style={{ backgroundColor: 'rgba(255,255,255,0.22)' }}>
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progressPercent}%`, backgroundColor: 'rgba(255,255,255,0.9)' }}
          />
        </div>
      </div>
    );
  }

  // ==========================================
  // STATE 1: SPACIOUS EXPANDED TIMER SHEET
  // ==========================================
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3"
      style={{ backgroundColor: 'rgba(27,33,30,0.44)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="w-full max-w-md rounded-[30px] p-5 space-y-4 shadow-2xl border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)',
        }}
      >
        {/* Top Row: Context + Sound + Minimize to Top */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span
              className="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full mb-1"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {badge}
            </span>
            <p className="text-xs font-medium truncate" style={{ color: 'var(--muted)' }}>
              {subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="tap-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              title={soundEnabled ? 'Som ligado' : 'Som desligado'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('docked')}
              className="tap-btn px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
            >
              <span>Fixar no topo</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Giant High-Contrast Countdown */}
        <div
          className="rounded-[24px] py-7 px-5 text-center space-y-3"
          style={{ backgroundColor: 'var(--surface-2)' }}
        >
          <div
            className="text-6xl font-bold tabular tracking-tight leading-none"
            style={{ color: secondsLeft === 0 ? 'var(--accent)' : 'var(--text)' }}
          >
            {formatTime(secondsLeft)}
          </div>
          <div
            className="w-full h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--border)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
          <p className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
            {secondsLeft === 0
              ? 'Tempo concluído — pronto para a próxima série!'
              : isPaused
              ? 'Timer pausado'
              : 'Respire fundo • ombros relaxados'}
          </p>
        </div>

        {/* Large Sweaty-Hand Controls */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleAdjust(-15)}
            className="tap-btn py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
          >
            −15s
          </button>
          <button
            type="button"
            onClick={handlePauseOrRestart}
            className="tap-btn py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent)' }}
          >
            {secondsLeft === 0 ? (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </>
            ) : isPaused ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Retomar</span>
              </>
            ) : (
              <>
                <Pause className="w-4 h-4" />
                <span>Pausar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleAdjust(15)}
            className="tap-btn py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
          >
            +15s
          </button>
        </div>

        {/* Presets */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--subtle)' }}>
            Atalhos:
          </span>
          <div className="flex items-center gap-1.5">
            {[60, 75, 90].map((secs) => {
              const active = totalSeconds === secs;
              return (
                <button
                  key={secs}
                  type="button"
                  onClick={() => handlePreset(secs)}
                  className="tap-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-2)',
                    color: active ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  {secs}s
                </button>
              );
            })}
          </div>
        </div>

        {/* Done Button */}
        <button
          type="button"
          onClick={onClose}
          className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm shadow-sm cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
        >
          Pronto — voltar para a série
        </button>
      </div>
    </div>
  );
};
