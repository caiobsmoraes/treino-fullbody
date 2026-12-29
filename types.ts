/**
 * Types and interfaces for Treino Full Body • Longevidade App
 */

export type WorkoutType = 'A' | 'B';
export type HistoricalWorkoutType = 'A' | 'B' | 'C';
export type ExercisePhase = 'prehab' | 'strength';
export type ExerciseSource = 'Laércio Refundini' | 'Squat University';

export interface ExerciseDefinition {
  id: string;
  workoutType: WorkoutType;
  phase: ExercisePhase;
  order: number;
  name: string;
  defaultSets: number;
  minReps: number;
  maxReps: number;
  pairGroup?: 1 | 2 | 3;
  pairCode?: string; // e.g. '1A', '1B'
  pairLabel?: string;
  pairHint?: string;
  isLegExercise: boolean; // Proteção Joelho (Condromalácia)
  isScapulaSensitive?: boolean; // Blindagem Escápula / Plano Escapular
  tagLabel?: string;
  tagTone?: 'accent' | 'warm' | 'calm';
  source: ExerciseSource;
  cue: string; // Dica curta de postura/execução visível direto no card
  defaultVideoUrl: string; // URL direta verificada do vídeo exato do exercício
  youtubeSearchUrl: string;
  customVideoUrl?: string;
  notes?: string;
  unit?: 'reps' | 'seconds';
}

export interface SetEntry {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  rir?: number;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetEntry[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  workoutType: HistoricalWorkoutType;
  date: string; // ISO date
  durationSeconds: number;
  weekNumber: number;
  warmupCompleted: boolean;
  prehabCompletedCount?: number;
  finisherCompleted?: boolean;
  kneePainLevel?: number; // 0 to 10
  scapulaPainLevel?: number; // 0 to 10
  exercises: ExerciseLog[];
  completed: boolean;
  notes?: string;
}

export interface BodyAssessment {
  id: string;
  date: string; // YYYY-MM-DD
  isQuickCheck: boolean;
  age?: number;
  gender?: 'male' | 'female';
  weightKg: number;
  bodyFatPercent?: number;
  fatMassKg?: number;
  leanMassKg?: number;
  waistUmbigo?: number;
  abdomen?: number;
  chest?: number;
  shoulders?: number;
  armRelaxed?: number;
  hips?: number;
  thigh?: number;
  notes?: string;
  photos?: {
    front?: string;
    side?: string;
    back?: string;
  };
}

export interface AppProgramSettings {
  programVersion?: number;
  startDate: string; // YYYY-MM-DD
  currentWeek: number; // 1 to 12
  restTimerDurationSeconds: number; // default 75
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  userAge: number;
  userGender: 'male' | 'female';
  targetWeightKg: number;
  targetBodyFatPercent: number;
}

export interface AppBackupData {
  version: number;
  exportDate: string;
  settings: AppProgramSettings;
  exercises: ExerciseDefinition[];
  workoutHistory: WorkoutSession[];
  assessments: BodyAssessment[];
}
