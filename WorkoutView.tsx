import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Minus,
  Play,
  Plus,
  Timer,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  AppProgramSettings,
  ExerciseDefinition,
  ExerciseLog,
  SetEntry,
  WorkoutSession,
  WorkoutType,
} from './types';
import { RestTimer, TimerMode } from './RestTimer';
import { soundService } from './sound';
import { getPeriodizationRules, getYouTubeEmbedUrl } from './storage';

interface WorkoutViewProps {
  workoutType: WorkoutType;
  initialPhase?: 0 | 1 | 2;
  settings: AppProgramSettings;
  exercises: ExerciseDefinition[];
  allWorkouts: WorkoutSession[];
  onFinishWorkout: (session: WorkoutSession) => void;
  onCancelWorkout: () => void;
  onToggleSound: () => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  workoutType,
  initialPhase = 0,
  settings,
  exercises,
  allWorkouts,
  onFinishWorkout,
  onCancelWorkout,
  onToggleSound,
}) => {
  const periodization = useMemo(
    () => getPeriodizationRules(settings.currentWeek),
    [settings.currentWeek]
  );

  const prehabExercises = useMemo(
    () =>
      exercises
        .filter((e) => e.workoutType === workoutType && e.phase === 'prehab')
        .sort((a, b) => a.order - b.order),
    [exercises, workoutType]
  );

  const strengthExercises = useMemo(
    () =>
      exercises
        .filter((e) => e.workoutType === workoutType && e.phase === 'strength')
        .sort((a, b) => a.order - b.order),
    [exercises, workoutType]
  );

  // Group strength exercises by pairGroup (1, 2, 3)
  const exercisePairs = useMemo(() => {
    const groups = new Map<number, ExerciseDefinition[]>();
    strengthExercises.forEach((ex) => {
      const g = ex.pairGroup ?? 99;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push(ex);
    });
    return Array.from(groups.entries())
      .sort(([a], [b]) => a - b)
      .map(([groupNum, list]) => ({
        groupNum,
        label: list[0]?.pairLabel || `Bloco ${groupNum}`,
        hint: list[0]?.pairHint || 'Alterne os exercícios do par com controle',
        exercises: list,
      }));
  }, [strengthExercises]);

  // Active 3-phase flow
  const [activePhase, setActivePhase] = useState<0 | 1 | 2>(initialPhase);

  // Session elapsed time
  const [startTime] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Prehab check state
  const [prehabDoneIds, setPrehabDoneIds] = useState<Record<string, boolean>>({});
  const [finisherDone, setFinisherDone] = useState(false);

  // Two-state Ergonomic Timer state
  const [timerMode, setTimerMode] = useState<TimerMode>('closed');
  const [timerSeconds, setTimerSeconds] = useState(settings.restTimerDurationSeconds);
  const [timerBadge, setTimerBadge] = useState('Descanso entre séries');
  const [timerSubtitle, setTimerSubtitle] = useState('Respire fundo e prepare a próxima série');
  const [timerTriggerKey, setTimerTriggerKey] = useState(0);

  // Modals
  const [activeVideoEx, setActiveVideoEx] = useState<ExerciseDefinition | null>(null);
  const [isCheckinOpen, setIsCheckinOpen] = useState(false);

  // Joint Check-in state (0–10)
  const [scapulaPain, setScapulaPain] = useState<number>(0);
  const [kneePain, setKneePain] = useState<number>(0);
  const [sessionNotes, setSessionNotes] = useState('');

  // History map for "Última vez" + safe Double Progression check
  const exerciseHistoryMap = useMemo(() => {
    const map = new Map<
      string,
      { lastSets: SetEntry[]; progressionReady: boolean; lastSummary: string }
    >();

    for (const ex of strengthExercises) {
      let foundSets: SetEntry[] | null = null;
      let prevSessionPainOk = true;

      for (const w of allWorkouts) {
        if (!w.completed) continue;
        const logged = w.exercises.find((e) => e.exerciseId === ex.id);
        if (logged && logged.sets.length > 0) {
          const doneSets = logged.sets.filter((s) => s.completed);
          if (doneSets.length > 0) {
            foundSets = doneSets;
            const kPain = w.kneePainLevel ?? 0;
            const sPain = w.scapulaPainLevel ?? 0;
            prevSessionPainOk = kPain <= 2 && sPain <= 2;
            break;
          }
        }
      }

      if (foundSets && foundSets.length > 0) {
        const lastSummary = foundSets
          .map((s) =>
            s.weightKg > 0
              ? `${s.weightKg}kg×${s.reps}`
              : `${s.reps}${ex.unit === 'seconds' ? 's' : ' reps'}`
          )
          .join(', ');

        const allHitMax = foundSets.every((s) => s.reps >= ex.maxReps);
        const isWeighted = foundSets.some((s) => s.weightKg > 0);

        map.set(ex.id, {
          lastSets: foundSets,
          progressionReady: allHitMax && prevSessionPainOk && isWeighted,
          lastSummary,
        });
      }
    }

    return map;
  }, [strengthExercises, allWorkouts]);

  // Active logs for strength exercises
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>(() =>
    strengthExercises.map((ex) => {
      const history = exerciseHistoryMap.get(ex.id);
      const targetSetsCount = periodization.calculateSetsForExercise(ex.defaultSets);

      const sets: SetEntry[] = [];
      for (let i = 1; i <= targetSetsCount; i++) {
        const prevSet = history?.lastSets?.[i - 1] || history?.lastSets?.[0];
        sets.push({
          setNumber: i,
          weightKg: prevSet ? prevSet.weightKg : 0,
          reps: prevSet ? prevSet.reps : ex.minReps,
          completed: false,
        });
      }

      return {
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets,
      };
    })
  );

  // Elapsed timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const formatElapsed = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const launchTimer = (secs: number, badge: string, subtitle: string) => {
    setTimerSeconds(secs);
    setTimerBadge(badge);
    setTimerSubtitle(subtitle);
    setTimerMode('expanded');
    setTimerTriggerKey((k) => k + 1);
  };

  const handleTogglePrehab = (id: string) => {
    setPrehabDoneIds((prev) => {
      const next = !prev[id];
      if (next && settings.soundEnabled) soundService.playTick();
      return { ...prev, [id]: next };
    });
  };

  const handleToggleSet = (
    exercise: ExerciseDefinition,
    setIndex: number,
    partnerExercise?: ExerciseDefinition
  ) => {
    setExerciseLogs((prev) =>
      prev.map((log) => {
        if (log.exerciseId !== exercise.id) return log;
        const updatedSets = log.sets.map((s, idx) => {
          if (idx !== setIndex) return s;
          const nextDone = !s.completed;
          if (nextDone) {
            if (settings.soundEnabled) soundService.playTick();
            const nextText = partnerExercise
              ? `Próximo: ${partnerExercise.pairCode || ''} • ${partnerExercise.name}`
              : `Próxima série de ${exercise.name}`;
            launchTimer(
              settings.restTimerDurationSeconds,
              `Série ${setIndex + 1} concluída ✓`,
              nextText
            );
          }
          return { ...s, completed: nextDone };
        });
        return { ...log, sets: updatedSets };
      })
    );
  };

  const handleUpdateWeight = (exerciseId: string, setIndex: number, delta: number) => {
    setExerciseLogs((prev) =>
      prev.map((log) => {
        if (log.exerciseId !== exerciseId) return log;
        return {
          ...log,
          sets: log.sets.map((s, idx) =>
            idx === setIndex
              ? { ...s, weightKg: Math.max(0, Math.round((s.weightKg + delta) * 2) / 2) }
              : s
          ),
        };
      })
    );
  };

  const handleUpdateReps = (exerciseId: string, setIndex: number, delta: number) => {
    setExerciseLogs((prev) =>
      prev.map((log) => {
        if (log.exerciseId !== exerciseId) return log;
        return {
          ...log,
          sets: log.sets.map((s, idx) =>
            idx === setIndex ? { ...s, reps: Math.max(1, s.reps + delta) } : s
          ),
        };
      })
    );
  };

  const handleDirectInput = (
    exerciseId: string,
    setIndex: number,
    field: 'weightKg' | 'reps',
    val: number
  ) => {
    setExerciseLogs((prev) =>
      prev.map((log) => {
        if (log.exerciseId !== exerciseId) return log;
        return {
          ...log,
          sets: log.sets.map((s, idx) =>
            idx === setIndex ? { ...s, [field]: Math.max(0, val) } : s
          ),
        };
      })
    );
  };

  const prehabDoneCount = prehabExercises.filter((e) => prehabDoneIds[e.id]).length;
  const totalSets = exerciseLogs.reduce((acc, l) => acc + l.sets.length, 0);
  const completedSets = exerciseLogs.reduce(
    (acc, l) => acc + l.sets.filter((s) => s.completed).length,
    0
  );

  const openCheckin = () => {
    setTimerMode('closed');
    setIsCheckinOpen(true);
  };

  const handleSaveSession = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#2C5E4A', '#6EB496', '#C4764E', '#3E6B7C'],
      });
    } catch {
      // ignore confetti errors
    }

    const session: WorkoutSession = {
      id: `workout_${Date.now()}`,
      workoutType,
      date: new Date().toISOString(),
      durationSeconds: elapsedSeconds,
      weekNumber: settings.currentWeek,
      warmupCompleted: prehabDoneCount >= Math.max(1, prehabExercises.length - 1),
      prehabCompletedCount: prehabDoneCount,
      finisherCompleted: finisherDone,
      kneePainLevel: kneePain,
      scapulaPainLevel: scapulaPain,
      exercises: exerciseLogs,
      completed: true,
      notes: sessionNotes.trim() || undefined,
    };

    onFinishWorkout(session);
  };

  const getPainGuidance = (val: number) => {
    if (val <= 2) {
      return {
        bg: 'var(--accent-soft)',
        color: 'var(--accent)',
        text: 'Zona verde — execução limpa, liberado progredir.',
      };
    }
    if (val === 3) {
      return {
        bg: 'var(--warm-soft)',
        color: 'var(--warm)',
        text: 'Limite tolerável — manter carga e observar em 24h.',
      };
    }
    return {
      bg: 'var(--danger-soft)',
      color: 'var(--danger)',
      text: 'Acima do limite — reduzir carga ou amplitude no próximo treino.',
    };
  };

  const tagStyleFor = (tone?: 'accent' | 'warm' | 'calm') => {
    if (tone === 'warm') return { backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' };
    if (tone === 'calm') return { backgroundColor: 'var(--calm-soft)', color: 'var(--calm)' };
    return { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' };
  };

  const scapulaGuide = getPainGuidance(scapulaPain);
  const kneeGuide = getPainGuidance(kneePain);

  return (
    <div className="pb-28">
      {/* Focused Active Workout Topbar */}
      <div
        className="sticky top-0 z-30 -mx-4 px-4 py-3 mb-4 flex items-center justify-between gap-2 border-b"
        style={{
          backgroundColor: 'rgba(246, 244, 239, 0.94)',
          backdropFilter: 'blur(14px)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onCancelWorkout}
            className="tap-btn w-9 h-9 rounded-full border flex items-center justify-center flex-shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
            aria-label="Sair do treino"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="text-sm font-bold leading-tight truncate" style={{ color: 'var(--text)' }}>
              Treino {workoutType} • Full Body
            </div>
            <div className="text-[11px] tabular mt-0.5" style={{ color: 'var(--muted)' }}>
              {formatElapsed(elapsedSeconds)} decorridos • meta 40 min
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() =>
              launchTimer(
                settings.restTimerDurationSeconds,
                'Cronômetro de descanso',
                'Respire fundo e controle a cadência'
              )
            }
            className="tap-btn w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--accent)',
            }}
            title="Abrir Timer"
            aria-label="Abrir Timer"
          >
            <Timer className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={openCheckin}
            className="tap-btn px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Concluir
          </button>
        </div>
      </div>

      {/* Two-State Ergonomic Timer (Docked at top OR Expanded Bottom Sheet) */}
      <RestTimer
        mode={timerMode}
        initialSeconds={timerSeconds}
        badge={timerBadge}
        subtitle={timerSubtitle}
        soundEnabled={settings.soundEnabled}
        vibrationEnabled={settings.vibrationEnabled}
        triggerKey={timerTriggerKey}
        onModeChange={setTimerMode}
        onClose={() => setTimerMode('closed')}
        onToggleSound={onToggleSound}
      />

      {/* 3-Phase Segmented Stepper */}
      <div
        className="rounded-2xl p-1.5 grid grid-cols-3 gap-1 border mb-4"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {[
          { idx: 0 as const, label: '01 Pré-Hab', sub: `${prehabDoneCount}/${prehabExercises.length} • 6m` },
          { idx: 1 as const, label: '02 Força', sub: `${completedSets}/${totalSets} • 27m` },
          { idx: 2 as const, label: '03 Bike', sub: finisherDone ? 'Feito ✓' : '6 min' },
        ].map((p) => {
          const active = activePhase === p.idx;
          return (
            <button
              key={p.idx}
              type="button"
              onClick={() => {
                setActivePhase(p.idx);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="tap-btn rounded-xl py-2 px-2 text-center cursor-pointer"
              style={
                active
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                  : { backgroundColor: 'transparent', color: 'var(--muted)' }
              }
            >
              <div className="text-xs font-semibold leading-tight">{p.label}</div>
              <div className="text-[11px] opacity-85 mt-0.5 tabular">{p.sub}</div>
            </button>
          );
        })}
      </div>

      {/* ============================================== */}
      {/* PHASE 0: PRÉ-HAB GUIADO (SQUAT UNIVERSITY 6M) */}
      {/* ============================================== */}
      {activePhase === 0 && (
        <div className="space-y-3.5">
          <div
            className="rounded-[24px] p-4 border space-y-2"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'var(--calm-soft)', color: 'var(--calm)' }}
              >
                Squat University • 6 min
              </span>
              <span className="text-xs font-semibold tabular" style={{ color: 'var(--muted)' }}>
                {prehabDoneCount} de {prehabExercises.length} prontos
              </span>
            </div>
            <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>
              Preparação de Escápula & Joelho
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              Substitui a bike genérica: solta a coluna torácica, ativa estabilizadores da escápula e
              reduz sensibilidade patelar antes das cargas.
            </p>
          </div>

          {prehabExercises.map((ex, i) => {
            const done = !!prehabDoneIds[ex.id];
            const repText =
              ex.minReps === ex.maxReps
                ? `${ex.defaultSets} × ${ex.minReps}${ex.unit === 'seconds' ? 's' : ' reps'}`
                : `${ex.defaultSets} × ${ex.minReps}–${ex.maxReps}${ex.unit === 'seconds' ? 's' : ' reps'}`;
            return (
              <div
                key={ex.id}
                className="rounded-[22px] p-4 border space-y-3 transition"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  opacity: done ? 0.72 : 1,
                }}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePrehab(ex.id)}
                    className="tap-btn mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-xs cursor-pointer"
                    style={
                      done
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                        : { backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }
                    }
                  >
                    {done ? <Check className="w-4 h-4 stroke-[3]" /> : i + 1}
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`text-sm font-bold leading-snug ${done ? 'line-through' : ''}`}
                      style={{ color: 'var(--text)' }}
                    >
                      {ex.name}
                    </h3>
                    <div
                      className="text-xs font-semibold mt-0.5"
                      style={{ color: 'var(--accent)' }}
                    >
                      {repText} {ex.notes ? `• ${ex.notes}` : ''}
                    </div>
                    <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {ex.cue}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center justify-between pt-2.5 border-t"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideoEx(ex)}
                    className="text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ver guia / vídeo</span>
                  </button>

                  {ex.unit === 'seconds' && (
                    <button
                      type="button"
                      onClick={() =>
                        launchTimer(
                          ex.minReps,
                          'Pré-Hab • Isometria',
                          `${ex.name} — mantenha sem dor articular`
                        )
                      }
                      className="tap-btn px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <Timer className="w-3.5 h-3.5" />
                      <span>Timer {ex.minReps}s</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setActivePhase(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <span>Ir para Bloco de Força (Pares)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================== */}
      {/* PHASE 1: FORÇA EM PARES ALTERNADOS (~27 MIN)  */}
      {/* ============================================== */}
      {activePhase === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1 text-xs">
            <span style={{ color: 'var(--muted)' }}>
              Toque em ✓ na série para abrir o descanso
            </span>
            <span className="font-semibold" style={{ color: 'var(--accent)' }}>
              {periodization.phaseBadge}
            </span>
          </div>

          {exercisePairs.map((pair) => (
            <div
              key={pair.groupNum}
              className="rounded-[26px] p-4 border space-y-4"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="pb-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--text)' }}>
                  {pair.label}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--muted)' }}>
                  {pair.hint}
                </div>
              </div>

              {pair.exercises.map((ex, idxInPair) => {
                const log = exerciseLogs.find((l) => l.exerciseId === ex.id);
                const history = exerciseHistoryMap.get(ex.id);
                const partner = pair.exercises[idxInPair === 0 ? 1 : 0];
                const repRangeLabel =
                  ex.minReps === ex.maxReps
                    ? `${ex.minReps} ${ex.unit === 'seconds' ? 'seg' : 'reps'}`
                    : `${ex.minReps}–${ex.maxReps} ${ex.unit === 'seconds' ? 'seg' : 'reps'}`;
                const isBodyweightOnly =
                  ex.id.includes('dead_bug') || ex.id.includes('prancha');

                return (
                  <div
                    key={ex.id}
                    className={`space-y-3 ${idxInPair > 0 ? 'pt-4 border-t' : ''}`}
                    style={idxInPair > 0 ? { borderColor: 'var(--border)' } : undefined}
                  >
                    {/* Exercise Heading */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {ex.pairCode && (
                            <span
                              className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
                            >
                              {ex.pairCode}
                            </span>
                          )}
                          {ex.tagLabel && (
                            <span
                              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                              style={tagStyleFor(ex.tagTone)}
                            >
                              {ex.tagLabel}
                            </span>
                          )}
                          <span className="text-[11px]" style={{ color: 'var(--subtle)' }}>
                            {repRangeLabel}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold leading-snug" style={{ color: 'var(--text)' }}>
                          {ex.name}
                        </h3>
                        <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {history ? `Última vez: ${history.lastSummary}` : ex.cue}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveVideoEx(ex)}
                        className="tap-btn w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer"
                        style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent)' }}
                        title="Ver dica e vídeo"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>

                    {/* Smart Double Progression Banner (Laércio Refundini + Pain <= 2/10) */}
                    {history?.progressionReady && (
                      <div
                        className="rounded-xl px-3 py-2 text-xs font-semibold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        ↑ Bateu o teto sem dor: +1 a +2 kg sugeridos hoje
                      </div>
                    )}

                    {/* Sweaty-hand friendly set rows (fit cleanly on 360px-390px mobile) */}
                    <div className="space-y-2">
                      {log?.sets.map((set, setIdx) => (
                        <div
                          key={set.setNumber}
                          className="rounded-2xl px-2 py-2 flex items-center justify-between gap-1.5 transition"
                          style={{
                            backgroundColor: set.completed
                              ? 'var(--accent-soft)'
                              : 'var(--surface-2)',
                          }}
                        >
                          <span
                            className="text-xs font-bold tabular w-4 text-center flex-shrink-0"
                            style={{ color: set.completed ? 'var(--accent)' : 'var(--subtle)' }}
                          >
                            {set.setNumber}
                          </span>

                          {/* Weight controls */}
                          <div className="flex items-center gap-0.5 flex-shrink-0">
                            {!isBodyweightOnly ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateWeight(ex.id, setIdx, -2)}
                                  className="tap-btn w-8 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                                  style={{
                                    backgroundColor: 'var(--surface)',
                                    borderColor: 'var(--border)',
                                    color: 'var(--text)',
                                  }}
                                  aria-label="Diminuir carga"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <div className="w-11 text-center">
                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    step="0.5"
                                    value={set.weightKg}
                                    onChange={(e) =>
                                      handleDirectInput(
                                        ex.id,
                                        setIdx,
                                        'weightKg',
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="w-full text-center text-xs font-bold tabular bg-transparent focus:outline-none"
                                    style={{ color: 'var(--text)' }}
                                    aria-label="Carga em kg"
                                  />
                                  <div
                                    className="text-[10px] leading-none"
                                    style={{ color: 'var(--subtle)' }}
                                  >
                                    kg
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateWeight(ex.id, setIdx, 2)}
                                  className="tap-btn w-8 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                                  style={{
                                    backgroundColor: 'var(--surface)',
                                    borderColor: 'var(--border)',
                                    color: 'var(--text)',
                                  }}
                                  aria-label="Aumentar carga"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="text-xs font-medium px-2" style={{ color: 'var(--muted)' }}>
                                Peso corporal
                              </span>
                            )}
                          </div>

                          {/* Reps / Seconds controls */}
                          <div className="flex items-center gap-0.5 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdateReps(ex.id, setIdx, -1)}
                              className="tap-btn w-7 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                              style={{
                                backgroundColor: 'var(--surface)',
                                borderColor: 'var(--border)',
                                color: 'var(--text)',
                              }}
                              aria-label="Diminuir repetições"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <div className="w-8 text-center">
                              <input
                                type="number"
                                inputMode="numeric"
                                value={set.reps}
                                onChange={(e) =>
                                  handleDirectInput(
                                    ex.id,
                                    setIdx,
                                    'reps',
                                    parseInt(e.target.value, 10) || 1
                                  )
                                }
                                className="w-full text-center text-xs font-bold tabular bg-transparent focus:outline-none"
                                style={{ color: 'var(--text)' }}
                                aria-label="Repetições"
                              />
                              <div
                                className="text-[10px] leading-none"
                                style={{ color: 'var(--subtle)' }}
                              >
                                {ex.unit === 'seconds' ? 'seg' : 'reps'}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleUpdateReps(ex.id, setIdx, 1)}
                              className="tap-btn w-7 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
                              style={{
                                backgroundColor: 'var(--surface)',
                                borderColor: 'var(--border)',
                                color: 'var(--text)',
                              }}
                              aria-label="Aumentar repetições"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Big thumb check button */}
                          <button
                            type="button"
                            onClick={() => handleToggleSet(ex, setIdx, partner)}
                            className="tap-btn w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer border"
                            style={
                              set.completed
                                ? {
                                    backgroundColor: 'var(--accent)',
                                    borderColor: 'transparent',
                                    color: 'var(--accent-text)',
                                  }
                                : {
                                    backgroundColor: 'var(--surface)',
                                    borderColor: 'var(--border)',
                                    color: 'var(--muted)',
                                  }
                            }
                            aria-label="Marcar série concluída"
                          >
                            <Check className="w-4 h-4 stroke-[2.6]" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              setActivePhase(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <span>Ir para Condicionamento Final (6 min)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================== */}
      {/* PHASE 2: FINISHER CONDICIONAMENTO (6 MIN)      */}
      {/* ============================================== */}
      {activePhase === 2 && (
        <div className="space-y-4">
          <div
            className="rounded-[26px] p-5 border space-y-4"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold px-3 py-1 rounded-full"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                Sem impacto no joelho
              </span>
              <span className="text-xs font-bold tabular" style={{ color: 'var(--text)' }}>
                6 minutos
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                Bike Ergométrica Intervalada Leve
              </h2>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                Ajuste o banco para o joelho ficar levemente flexionado no ponto baixo. Eleva fôlego
                e saúde cardiovascular sem comprimir a patela.
              </p>
            </div>

            <div className="space-y-2">
              <div
                className="rounded-2xl p-3.5 flex items-center justify-between text-xs"
                style={{ backgroundColor: 'var(--surface-2)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--text)' }}>
                  1. Aquecimento suave
                </span>
                <span className="tabular font-semibold" style={{ color: 'var(--muted)' }}>
                  1 min
                </span>
              </div>
              <div
                className="rounded-2xl p-3.5 flex items-center justify-between text-xs"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <div>
                  <div className="font-bold">2. Bloco principal (4 rodadas)</div>
                  <div className="opacity-85 mt-0.5">45s ritmo firme + 30s giro solto</div>
                </div>
                <span className="tabular font-bold">5 min</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  launchTimer(45, 'Bike • Ritmo Firme', '45s pedalando firme sem impacto no joelho')
                }
                className="tap-btn py-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Timer className="w-4 h-4" />
                <span>Timer 45s firme</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  launchTimer(30, 'Bike • Giro Solto', '30s recuperando a respiração')
                }
                className="tap-btn py-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
              >
                <Timer className="w-4 h-4" />
                <span>Timer 30s leve</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFinisherDone((v) => !v)}
              className="tap-btn w-full py-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 border cursor-pointer"
              style={
                finisherDone
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'transparent',
                      color: 'var(--accent)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--muted)',
                    }
              }
            >
              <Check className="w-4 h-4" />
              <span>{finisherDone ? 'Condicionamento concluído ✓' : 'Marcar bike como concluída'}</span>
            </button>

            <p className="text-[11px]" style={{ color: 'var(--subtle)' }}>
              Dia mais cansado? Troque por 6 min contínuos em ritmo leve (elíptico ou caminhada
              inclinada leve também funcionam).
            </p>
          </div>

          <button
            type="button"
            onClick={openCheckin}
            className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm shadow-sm cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            Finalizar treino e registrar articulações ✓
          </button>
        </div>
      )}

      {/* ============================================== */}
      {/* VIDEO / CUE QUICK MODAL                        */}
      {/* ============================================== */}
      {activeVideoEx && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3"
          style={{ backgroundColor: 'rgba(27,33,30,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="w-full max-w-md rounded-[28px] p-5 space-y-4 shadow-2xl border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-1"
                  style={
                    activeVideoEx.source === 'Squat University'
                      ? { backgroundColor: 'var(--calm-soft)', color: 'var(--calm)' }
                      : { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                  }
                >
                  {activeVideoEx.source}
                </span>
                <h3 className="text-base font-bold leading-snug">{activeVideoEx.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoEx(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const directUrl = activeVideoEx.customVideoUrl || activeVideoEx.defaultVideoUrl;
              const embedUrl = getYouTubeEmbedUrl(directUrl);
              return (
                <>
                  {embedUrl && (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner">
                      <iframe
                        src={embedUrl}
                        title={activeVideoEx.name}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  <div
                    className="rounded-2xl p-4 space-y-1.5"
                    style={{ backgroundColor: 'var(--surface-2)' }}
                  >
                    <div className="text-xs font-bold">Ponto-chave de execução</div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {activeVideoEx.cue}
                    </p>
                    {activeVideoEx.notes && (
                      <p className="text-[11px] pt-1" style={{ color: 'var(--subtle)' }}>
                        Obs.: {activeVideoEx.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={directUrl || activeVideoEx.youtubeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tap-btn flex-1 py-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                    >
                      <span>Abrir vídeo no YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveVideoEx(null)}
                      className="tap-btn px-4 py-3.5 rounded-2xl text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
                    >
                      Fechar
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ============================================== */}
      {/* POST-WORKOUT JOINT CHECK-IN MODAL              */}
      {/* ============================================== */}
      {isCheckinOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3"
          style={{ backgroundColor: 'rgba(27,33,30,0.48)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="w-full max-w-md rounded-[30px] p-5 space-y-4 shadow-2xl border max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full mb-1.5 tabular"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  Treino {workoutType} • {Math.max(1, Math.round(elapsedSeconds / 60))} min
                </span>
                <h3 className="text-lg font-bold leading-tight">Check-in Articular</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Registre como ficaram escápula e joelho hoje (0 = sem dor).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckinOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scapula Slider */}
            <div className="rounded-2xl p-3.5 space-y-2" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Espinha da Escápula / Ombro</span>
                <span
                  className="tabular px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: scapulaGuide.bg, color: scapulaGuide.color }}
                >
                  {scapulaPain} / 10
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={scapulaPain}
                onChange={(e) => setScapulaPain(Number(e.target.value))}
                className="wellness-range w-full"
              />
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {scapulaGuide.text}
              </p>
            </div>

            {/* Knee Slider */}
            <div className="rounded-2xl p-3.5 space-y-2" style={{ backgroundColor: 'var(--surface-2)' }}>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Joelho (Condromalácia)</span>
                <span
                  className="tabular px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: kneeGuide.bg, color: kneeGuide.color }}
                >
                  {kneePain} / 10
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={kneePain}
                onChange={(e) => setKneePain(Number(e.target.value))}
                className="wellness-range w-full"
              />
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {kneeGuide.text}
              </p>
            </div>

            {/* Optional Notes */}
            <div>
              <label className="text-xs font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                Anotação rápida (opcional)
              </label>
              <textarea
                rows={2}
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Ex.: escápula super solta depois do wall slide, leg press leve..."
                className="w-full rounded-2xl p-3 text-xs border focus:outline-none resize-none"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleSaveSession}
              className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm shadow-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              Salvar treino e voltar ao início
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
