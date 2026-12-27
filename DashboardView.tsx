import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import {
  AppProgramSettings,
  BodyAssessment,
  WorkoutSession,
  WorkoutType,
} from './types';
import { getNextWorkoutType, getPeriodizationRules } from './storage';
import { NavTab } from './Navbar';

interface DashboardViewProps {
  settings: AppProgramSettings;
  workouts: WorkoutSession[];
  assessments: BodyAssessment[];
  onStartWorkout: (type: WorkoutType, initialPhase?: 0 | 1 | 2) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  settings,
  workouts,
  onStartWorkout,
  onNavigateTab,
}) => {
  const completedWorkouts = workouts.filter((w) => w.completed);
  const lastWorkout = completedWorkouts[0];
  const suggestedType = getNextWorkoutType(lastWorkout?.workoutType);

  const [selectedType, setSelectedType] = useState<WorkoutType>(suggestedType);

  useEffect(() => {
    setSelectedType(suggestedType);
  }, [suggestedType]);

  const periodization = getPeriodizationRules(settings.currentWeek);

  // Workouts in last 7 days
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const workoutsThisWeek = completedWorkouts.filter(
    (w) => new Date(w.date) >= oneWeekAgo
  );

  // Build weekly cycle slots (A-B-A or B-A-B depending on current week)
  const weeklyCycle: WorkoutType[] =
    settings.currentWeek % 2 === 1 ? ['A', 'B', 'A'] : ['B', 'A', 'B'];

  // Joint Pulse stats (latest vs previous)
  const scapulaLogs = completedWorkouts.filter((w) => typeof w.scapulaPainLevel === 'number');
  const kneeLogs = completedWorkouts.filter((w) => typeof w.kneePainLevel === 'number');

  const latestScapula = scapulaLogs[0]?.scapulaPainLevel;
  const prevScapula = scapulaLogs[1]?.scapulaPainLevel;
  const latestKnee = kneeLogs[0]?.kneePainLevel;
  const prevKnee = kneeLogs[1]?.kneePainLevel;

  const getTrendBadge = (latest?: number, prev?: number) => {
    if (latest === undefined) return { label: 'Sem registro', tone: 'calm' as const };
    if (latest > 3) return { label: 'Atenção', tone: 'danger' as const };
    if (prev !== undefined && latest < prev) return { label: '↓ caindo', tone: 'accent' as const };
    if (latest <= 2) return { label: 'Estável', tone: 'accent' as const };
    return { label: 'Limite 3/10', tone: 'warm' as const };
  };

  const scapulaTrend = getTrendBadge(latestScapula, prevScapula);
  const kneeTrend = getTrendBadge(latestKnee, prevKnee);

  const toneStyles = {
    accent: { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' },
    warm: { backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' },
    calm: { backgroundColor: 'var(--calm-soft)', color: 'var(--calm)' },
    danger: { backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' },
  };

  const workoutInfo: Record<WorkoutType, { title: string; subtitle: string }> = {
    A: {
      title: 'Treino A',
      subtitle: 'Joelho Seguro • Empurrar & Puxar Horizontal • Posterior sem Stiff',
    },
    B: {
      title: 'Treino B',
      subtitle: 'Glúteo & Quadril • Puxar/Empurrar Vertical no Plano Escapular',
    },
  };

  const otherType: WorkoutType = selectedType === 'A' ? 'B' : 'A';

  return (
    <div className="space-y-4 pb-28">
      {/* Weekly Consistency Card */}
      <section
        className="rounded-[24px] p-4 border flex items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div>
          <div className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
            Constância da semana
          </div>
          <div className="text-base font-bold mt-0.5 tabular" style={{ color: 'var(--text)' }}>
            {Math.min(workoutsThisWeek.length, 3)} de 3 treinos feitos
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>
            Ciclo sugerido: {weeklyCycle.join(' → ')}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {weeklyCycle.map((slot, idx) => {
            const done = idx < workoutsThisWeek.length;
            return (
              <div
                key={idx}
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold"
                style={
                  done
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                    : {
                        backgroundColor: 'var(--surface-2)',
                        color: 'var(--muted)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                {done ? (
                  <span className="flex items-center gap-0.5">
                    {slot}
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                ) : (
                  slot
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Hero Next Session Card */}
      <section
        className="rounded-[28px] p-5 border space-y-4 shadow-sm"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {selectedType === suggestedType ? 'Próxima sessão recomendada' : 'Sessão selecionada'}
          </span>
          <span className="text-xs font-semibold tabular" style={{ color: 'var(--muted)' }}>
            ~39 min
          </span>
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
            {workoutInfo[selectedType].title}
          </h2>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
            {workoutInfo[selectedType].subtitle}
          </p>
        </div>

        {/* 3-Stage Clickable Timeline */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { phase: 0 as const, time: '01 • 6 min', name: 'Pré-Hab', sub: 'Squat U' },
            { phase: 1 as const, time: '02 • 27 min', name: 'Força A/B', sub: '3 pares' },
            { phase: 2 as const, time: '03 • 6 min', name: 'Bike leve', sub: 'Sem impacto' },
          ].map((block) => (
            <button
              key={block.phase}
              type="button"
              onClick={() => onStartWorkout(selectedType, block.phase)}
              className="tap-btn rounded-2xl p-3 text-left border cursor-pointer"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
            >
              <div className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                {block.time}
              </div>
              <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--text)' }}>
                {block.name}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--subtle)' }}>
                {block.sub}
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onStartWorkout(selectedType, 0)}
          className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
        >
          <span>Iniciar {workoutInfo[selectedType].title}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span style={{ color: 'var(--subtle)' }}>Prefere alternar hoje?</span>
          <button
            type="button"
            onClick={() => setSelectedType(otherType)}
            className="font-semibold cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            Trocar para Treino {otherType}
          </button>
        </div>
      </section>

      {/* Joint Pulse Card (Scapula + Knee) */}
      <section
        className="rounded-[24px] p-4 border space-y-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold" style={{ color: 'var(--text)' }}>
            Pulso Articular
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('assessments')}
            className="text-xs font-semibold flex items-center gap-0.5 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <span>Histórico</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Scapula */}
          <div
            className="rounded-2xl p-3 border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <div className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
              Escápula / Ombro
            </div>
            <div className="flex items-baseline justify-between gap-1 mt-1.5">
              <span className="text-xl font-bold tabular" style={{ color: 'var(--text)' }}>
                {latestScapula !== undefined ? latestScapula : '—'}
                {latestScapula !== undefined && (
                  <span className="text-xs font-normal" style={{ color: 'var(--subtle)' }}>
                    /10
                  </span>
                )}
              </span>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                style={toneStyles[scapulaTrend.tone]}
              >
                {scapulaTrend.label}
              </span>
            </div>
            <div className="text-[11px] mt-1" style={{ color: 'var(--subtle)' }}>
              Sem Stiff pendurado
            </div>
          </div>

          {/* Knee */}
          <div
            className="rounded-2xl p-3 border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <div className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
              Joelho
            </div>
            <div className="flex items-baseline justify-between gap-1 mt-1.5">
              <span className="text-xl font-bold tabular" style={{ color: 'var(--text)' }}>
                {latestKnee !== undefined ? latestKnee : '—'}
                {latestKnee !== undefined && (
                  <span className="text-xs font-normal" style={{ color: 'var(--subtle)' }}>
                    /10
                  </span>
                )}
              </span>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                style={toneStyles[kneeTrend.tone]}
              >
                {kneeTrend.label}
              </span>
            </div>
            <div className="text-[11px] mt-1" style={{ color: 'var(--subtle)' }}>
              Isometria ativa
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          Regra de ouro: dor tolerável até{' '}
          <strong style={{ color: 'var(--text)' }}>3/10</strong> que some em 24h. Só suba carga com
          técnica limpa e dor ≤ 2/10.
        </p>
      </section>

      {/* Calm Periodization Phase Card */}
      <section
        className="rounded-[24px] p-4 border space-y-2"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold" style={{ color: 'var(--text)' }}>
              {periodization.phaseTitle} • Semana {settings.currentWeek} de 12
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--subtle)' }}>
              Método Laércio Refundini + Squat University
            </div>
          </div>
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0"
            style={{
              backgroundColor: periodization.isDeload ? 'var(--warm-soft)' : 'var(--calm-soft)',
              color: periodization.isDeload ? 'var(--warm)' : 'var(--calm)',
            }}
          >
            {periodization.phaseBadge}
          </span>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          {periodization.rirText}
        </p>
      </section>
    </div>
  );
};
