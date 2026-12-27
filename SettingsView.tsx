import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Volume2,
  Vibrate,
  Calendar,
  Timer,
  Check,
  AlertCircle,
  FileJson,
  ShieldCheck,
} from 'lucide-react';
import { AppProgramSettings } from './types';
import { storage, getPeriodizationRules } from './storage';

interface SettingsViewProps {
  settings: AppProgramSettings;
  onUpdateSettings: (settings: AppProgramSettings) => void;
  onRefreshData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onRefreshData,
}) => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const periodization = getPeriodizationRules(settings.currentWeek);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  const handleExportBackup = async () => {
    try {
      const json = await storage.exportFullBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `backup_treino_fullbody_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccess('Backup exportado com sucesso! Guarde o arquivo no seu Drive ou iCloud.');
    } catch (e) {
      showError('Erro ao exportar backup: ' + (e as Error).message);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await storage.importFullBackup(text);
      onRefreshData();
      showSuccess('Backup restaurado com sucesso!');
    } catch {
      showError('Falha ao restaurar backup. Verifique se o arquivo JSON é válido.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 pb-28">
      {successMessage && (
        <div
          className="rounded-2xl p-3.5 text-xs font-semibold flex items-center gap-2"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          className="rounded-2xl p-3.5 text-xs font-semibold flex items-center gap-2"
          style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Cycle Week */}
      <section
        className="rounded-[24px] p-5 border space-y-3.5"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
            Semana Atual do Ciclo (1 a 12)
          </h2>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => {
            const selected = settings.currentWeek === w;
            const isDeload = w === 7;
            return (
              <button
                key={w}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, currentWeek: w })}
                className="tap-btn py-2.5 rounded-xl text-xs font-bold tabular cursor-pointer border"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'transparent',
                        color: 'var(--accent-text)',
                      }
                    : isDeload
                    ? {
                        backgroundColor: 'var(--warm-soft)',
                        borderColor: 'transparent',
                        color: 'var(--warm)',
                      }
                    : {
                        backgroundColor: 'var(--surface-2)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }
                }
              >
                {w}
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--text)' }}>{periodization.phaseTitle}:</strong>{' '}
          {periodization.rirText}
        </p>
      </section>

      {/* Rest Timer Preferences */}
      <section
        className="rounded-[24px] p-5 border space-y-3.5"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
            Timer de Descanso
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[60, 75, 90].map((secs) => {
            const active = settings.restTimerDurationSeconds === secs;
            return (
              <button
                key={secs}
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, restTimerDurationSeconds: secs })
                }
                className="tap-btn py-3 rounded-2xl text-xs font-bold cursor-pointer border"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'transparent',
                        color: 'var(--accent-text)',
                      }
                    : {
                        backgroundColor: 'var(--surface-2)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }
                }
              >
                {secs}s
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
            }
            className="tap-btn w-full flex items-center justify-between p-3.5 rounded-2xl text-xs cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)' }}
          >
            <span className="flex items-center gap-2 font-semibold" style={{ color: 'var(--text)' }}>
              <Volume2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Aviso sonoro ao zerar o timer
            </span>
            <span
              className="font-semibold px-2.5 py-1 rounded-full"
              style={
                settings.soundEnabled
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  : { backgroundColor: 'var(--border)', color: 'var(--muted)' }
              }
            >
              {settings.soundEnabled ? 'Ativo' : 'Desligado'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, vibrationEnabled: !settings.vibrationEnabled })
            }
            className="tap-btn w-full flex items-center justify-between p-3.5 rounded-2xl text-xs cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)' }}
          >
            <span className="flex items-center gap-2 font-semibold" style={{ color: 'var(--text)' }}>
              <Vibrate className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              Vibração no celular ao zerar
            </span>
            <span
              className="font-semibold px-2.5 py-1 rounded-full"
              style={
                settings.vibrationEnabled
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  : { backgroundColor: 'var(--border)', color: 'var(--muted)' }
              }
            >
              {settings.vibrationEnabled ? 'Ativo' : 'Desligado'}
            </span>
          </button>
        </div>
      </section>

      {/* Local Backup */}
      <section
        className="rounded-[24px] p-5 border space-y-3.5"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <FileJson className="w-4 h-4" style={{ color: 'var(--warm)' }} />
          <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
            Backup & Privacidade Local
          </h2>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          Seus treinos, histórico articular e medidas ficam salvos apenas no seu aparelho (funciona
          100% offline na academia).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="tap-btn py-3.5 px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <Download className="w-4 h-4" />
            <span>Exportar backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="tap-btn py-3.5 px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 border cursor-pointer"
            style={{
              backgroundColor: 'var(--surface-2)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <Upload className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Restaurar backup</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </section>

      <div
        className="rounded-[22px] p-4 border text-xs flex items-start gap-2.5"
        style={{
          backgroundColor: 'var(--surface-2)',
          borderColor: 'var(--border)',
          color: 'var(--muted)',
        }}
      >
        <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <p className="leading-relaxed">
          Programa desenhado sob medida: Full Body A/B (3×/semana, ~39 min) com blindagem de
          escápula, proteção de condromalácia patelar e condicionamento sem impacto.
        </p>
      </div>
    </div>
  );
};
