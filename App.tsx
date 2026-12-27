import React, { useEffect, useState } from 'react';
import { ArrowRight, Dumbbell } from 'lucide-react';
import {
  AppProgramSettings,
  BodyAssessment,
  ExerciseDefinition,
  WorkoutSession,
  WorkoutType,
} from './types';
import {
  DEFAULT_SETTINGS,
  getNextWorkoutType,
  getPeriodizationRules,
  storage,
} from './storage';
import { Navbar, NavTab } from './Navbar';
import { DashboardView } from './DashboardView';
import { WorkoutView } from './WorkoutView';
import { ExercisesView } from './ExercisesView';
import { AssessmentsView } from './AssessmentsView';
import { SettingsView } from './SettingsView';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

  const [settings, setSettings] = useState<AppProgramSettings>(DEFAULT_SETTINGS);
  const [exercises, setExercises] = useState<ExerciseDefinition[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [assessments, setAssessments] = useState<BodyAssessment[]>([]);

  const [activeWorkoutType, setActiveWorkoutType] = useState<WorkoutType | null>(null);
  const [activeInitialPhase, setActiveInitialPhase] = useState<0 | 1 | 2>(0);

  const loadData = async () => {
    try {
      await storage.initializeDefaults();
      const [s, ex, w, a] = await Promise.all([
        storage.getSettings(),
        storage.getAllExercises(),
        storage.getAllWorkouts(),
        storage.getAllAssessments(),
      ]);
      setSettings(s);
      setExercises(ex);
      setWorkouts(w);
      setAssessments(a);
    } catch (e) {
      console.error('Erro ao carregar dados:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartWorkout = (type: WorkoutType, initialPhase: 0 | 1 | 2 = 0) => {
    setActiveWorkoutType(type);
    setActiveInitialPhase(initialPhase);
    setCurrentTab('workout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishWorkout = async (session: WorkoutSession) => {
    await storage.saveWorkout(session);
    setActiveWorkoutType(null);
    setCurrentTab('dashboard');
    await loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelWorkout = () => {
    if (confirm('Deseja sair do treino em andamento? As séries não serão salvas.')) {
      setActiveWorkoutType(null);
      setCurrentTab('dashboard');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    if (confirm('Deseja excluir este registro de treino?')) {
      await storage.deleteWorkout(id);
      const updated = await storage.getAllWorkouts();
      setWorkouts(updated);
    }
  };

  const handleSaveExercise = async (ex: ExerciseDefinition) => {
    await storage.saveExercise(ex);
    const updated = await storage.getAllExercises();
    setExercises(updated);
  };

  const handleSaveAssessment = async (assessment: BodyAssessment) => {
    await storage.saveAssessment(assessment);
    const updated = await storage.getAllAssessments();
    setAssessments(updated);
  };

  const handleDeleteAssessment = async (id: string) => {
    if (confirm('Deseja excluir este registro de avaliação?')) {
      await storage.deleteAssessment(id);
      const updated = await storage.getAllAssessments();
      setAssessments(updated);
    }
  };

  const handleUpdateSettings = async (newSettings: AppProgramSettings) => {
    await storage.saveSettings(newSettings);
    setSettings(newSettings);
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
      >
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Dumbbell className="w-6 h-6" />
        </div>
        <p className="text-sm font-bold">Preparando Treino Full Body...</p>
        <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
          Carregando seus dados locais offline
        </p>
      </div>
    );
  }

  const lastWorkout = workouts.find((w) => w.completed);
  const nextWorkoutType = getNextWorkoutType(lastWorkout?.workoutType);
  const periodization = getPeriodizationRules(settings.currentWeek);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      <div className="w-full max-w-lg mx-auto flex-1 flex flex-col">
        <Navbar
          currentTab={currentTab}
          onTabChange={(tab) => {
            setCurrentTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          currentWeek={settings.currentWeek}
          phaseTitle={periodization.phaseTitle}
          isWorkoutActive={!!activeWorkoutType}
        />

        <main className="flex-1 px-4 pt-4">
          {currentTab === 'dashboard' && (
            <DashboardView
              settings={settings}
              workouts={workouts}
              assessments={assessments}
              onStartWorkout={handleStartWorkout}
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'workout' &&
            (activeWorkoutType ? (
              <WorkoutView
                key={`${activeWorkoutType}_${activeInitialPhase}`}
                workoutType={activeWorkoutType}
                initialPhase={activeInitialPhase}
                settings={settings}
                exercises={exercises}
                allWorkouts={workouts}
                onFinishWorkout={handleFinishWorkout}
                onCancelWorkout={handleCancelWorkout}
                onToggleSound={() =>
                  handleUpdateSettings({
                    ...settings,
                    soundEnabled: !settings.soundEnabled,
                  })
                }
              />
            ) : (
              <div className="space-y-4 pb-28">
                <div
                  className="rounded-[24px] p-5 border space-y-1.5"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full inline-block"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    Full Body Alternado A/B
                  </span>
                  <h2 className="text-xl font-bold pt-1">Escolha a sessão de hoje</h2>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Cada sessão dura ~39 min: 6 min Pré-Hab (Squat University) → 27 min Força em
                    Pares → 6 min Bike leve sem impacto.
                  </p>
                </div>

                {(['A', 'B'] as WorkoutType[]).map((type) => {
                  const isSuggested = type === nextWorkoutType;
                  return (
                    <div
                      key={type}
                      className="rounded-[26px] p-5 border space-y-3.5"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: isSuggested ? 'var(--accent)' : 'var(--border)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold"
                          style={
                            isSuggested
                              ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                              : { backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }
                          }
                        >
                          Treino {type}
                        </span>
                        {isSuggested && (
                          <span
                            className="text-xs font-semibold"
                            style={{ color: 'var(--accent)' }}
                          >
                            Recomendado hoje
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-lg font-bold">
                          {type === 'A'
                            ? 'Joelho Seguro & Empurrar/Puxar Horizontal'
                            : 'Glúteo/Quadril & Plano Escapular Vertical'}
                        </h3>
                        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {type === 'A'
                            ? 'Pré-Hab torácica + serrátil + isometria de quadríceps • Leg Press, Remada Peito Apoiado, Supino Inclinado, Cadeira Flexora, Face Pull e Dead Bug.'
                            : 'Pré-Hab Open Book + manguito + Touchdown Squat • Elevação Pélvica, Puxada Neutra, Box Squat, Desenvolvimento Plano Escapular, Abdutora e Prancha Lateral.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartWorkout(type, 0)}
                        className="tap-btn w-full py-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                        style={
                          isSuggested
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                            : { backgroundColor: 'var(--surface-2)', color: 'var(--text)' }
                        }
                      >
                        <span>Iniciar Treino {type}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}

          {currentTab === 'exercises' && (
            <ExercisesView
              exercises={exercises}
              workouts={workouts}
              onSaveExercise={handleSaveExercise}
            />
          )}

          {currentTab === 'assessments' && (
            <AssessmentsView
              assessments={assessments}
              workouts={workouts}
              settings={settings}
              onSaveAssessment={handleSaveAssessment}
              onDeleteAssessment={handleDeleteAssessment}
              onDeleteWorkout={handleDeleteWorkout}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRefreshData={loadData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
