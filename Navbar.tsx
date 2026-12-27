import React from 'react';
import {
  Home,
  Dumbbell,
  PlaySquare,
  TrendingUp,
  Settings,
  WifiOff,
  ChevronLeft,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from './useOnlineStatus';

export type NavTab = 'dashboard' | 'workout' | 'exercises' | 'assessments' | 'settings';

interface NavbarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  currentWeek: number;
  phaseTitle: string;
  isWorkoutActive: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  currentWeek,
  phaseTitle,
  isWorkoutActive,
}) => {
  const isOnline = useOnlineStatus();

  const headerMeta: Record<NavTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Treino Full Body',
      subtitle: `Semana ${currentWeek} de 12 • ${phaseTitle}`,
    },
    workout: {
      title: 'Sessão do Dia',
      subtitle: 'Full Body A/B • até 40 min',
    },
    exercises: {
      title: 'Guias de Execução',
      subtitle: 'Laércio Refundini & Squat University',
    },
    assessments: {
      title: 'Evolução & Longevidade',
      subtitle: 'Articulações, constância e medidas',
    },
    settings: {
      title: 'Ajustes & Backup',
      subtitle: 'Ciclo, descanso e dados locais',
    },
  };

  // Hide global topbar when inside an active workout (WorkoutView renders its own focused topbar)
  const hideTopHeader = currentTab === 'workout' && isWorkoutActive;

  return (
    <>
      {!hideTopHeader && (
        <header
          className="sticky top-0 z-30 px-5 pt-4 pb-3 flex items-center justify-between gap-3 border-b"
          style={{
            backgroundColor: 'rgba(246, 244, 239, 0.92)',
            backdropFilter: 'blur(14px)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {currentTab === 'settings' && (
              <button
                onClick={() => onTabChange('dashboard')}
                className="tap-btn w-9 h-9 rounded-full border flex items-center justify-center flex-shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
                aria-label="Voltar"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div className="min-w-0">
              <h1
                className="text-lg font-bold tracking-tight leading-tight truncate"
                style={{ color: 'var(--text)' }}
              >
                {headerMeta[currentTab].title}
              </h1>
              <p className="text-xs truncate mt-0.5" style={{ color: 'var(--muted)' }}>
                {headerMeta[currentTab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {!isOnline && (
              <span
                className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                title="Modo offline ativo"
              >
                <WifiOff className="w-3 h-3" />
                <span>Offline</span>
              </span>
            )}

            <PWAInstallButton />

            <button
              onClick={() => onTabChange(currentTab === 'settings' ? 'dashboard' : 'settings')}
              className="tap-btn w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor:
                  currentTab === 'settings' ? 'var(--accent-soft)' : 'var(--surface)',
                borderColor: currentTab === 'settings' ? 'transparent' : 'var(--border)',
                color: currentTab === 'settings' ? 'var(--accent)' : 'var(--muted)',
              }}
              aria-label="Ajustes e Backup"
              title="Ajustes e Backup"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {/* Bottom 4-Tab Thumb-Friendly Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t px-3 pt-2 pb-safe max-w-lg mx-auto"
        style={{
          backgroundColor: 'var(--nav-bg)',
          borderColor: 'var(--border)',
          backdropFilter: 'blur(16px)',
        }}
      >
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'dashboard' as NavTab, label: 'Hoje', Icon: Home },
            { id: 'workout' as NavTab, label: 'Treino', Icon: Dumbbell },
            { id: 'exercises' as NavTab, label: 'Guias', Icon: PlaySquare },
            { id: 'assessments' as NavTab, label: 'Evolução', Icon: TrendingUp },
          ].map(({ id, label, Icon }) => {
            const active = currentTab === id;
            return (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className="tap-btn relative flex flex-col items-center justify-center py-2 rounded-2xl cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--subtle)',
                }}
              >
                {id === 'workout' && isWorkoutActive && (
                  <span
                    className="absolute top-1.5 right-6 w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.9} />
                <span className="text-[11px] mt-1 font-semibold">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
