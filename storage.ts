import {
  AppBackupData,
  AppProgramSettings,
  BodyAssessment,
  ExerciseDefinition,
  HistoricalWorkoutType,
  WorkoutSession,
  WorkoutType,
} from './types';

const DB_NAME = 'treino_fullbody_db';
const DB_VERSION = 1;
export const CURRENT_PROGRAM_VERSION = 3;

const ytSearch = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

/**
 * Novo Plano Full Body A/B — Longevidade & Blindagem Articular (3x/sem • ~39 min)
 * Combina progressão dupla eficiente (Laércio Refundini) + pré-hab articular (Squat University)
 * Todos os 18 exercícios possuem vídeo direto verificado para o movimento exato.
 */
export const DEFAULT_EXERCISES: ExerciseDefinition[] = [
  // ==========================================
  // TREINO A — PRÉ-HAB (SQUAT UNIVERSITY • 6 MIN)
  // ==========================================
  {
    id: 'a_prehab_toracica',
    workoutType: 'A',
    phase: 'prehab',
    order: 1,
    name: 'Extensão Torácica no Banco ou Rolo',
    defaultSets: 1,
    minReps: 10,
    maxReps: 10,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Mobilidade Torácica',
    tagTone: 'calm',
    source: 'Squat University',
    cue: 'Abre a coluna torácica travada do computador para a escápula deslizar limpa durante todo o treino.',
    notes: '10 repetições lentas expirando ao estender.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=9Y11Kc0E0og',
    youtubeSearchUrl: ytSearch('Foam Roller Thoracic Extension'),
  },
  {
    id: 'a_prehab_scapular_pushup',
    workoutType: 'A',
    phase: 'prehab',
    order: 2,
    name: 'Scapular Push-Up ou Wall Slide',
    defaultSets: 2,
    minReps: 10,
    maxReps: 10,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Ativação Serrátil',
    tagTone: 'calm',
    source: 'Squat University',
    cue: 'Ativa o serrátil anterior e tira sobrecarga da espinha da escápula. Mantenha ombros longe das orelhas.',
    notes: '2 séries de 10 repetições controladas, sem dor.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=WIdjSjzNS2A',
    youtubeSearchUrl: ytSearch('Serratus Wall Slides'),
  },
  {
    id: 'a_prehab_isometria_quad',
    workoutType: 'A',
    phase: 'prehab',
    order: 3,
    name: 'Isometria Analgésica de Quadríceps',
    defaultSets: 2,
    minReps: 35,
    maxReps: 40,
    unit: 'seconds',
    isLegExercise: true,
    tagLabel: 'Alívio Patelar',
    tagTone: 'warm',
    source: 'Squat University',
    cue: 'Cadeira extensora isométrica em ângulo indolor (~60°) ou Wall Sit alto. Reduz sensibilidade da patela antes do Leg Press.',
    notes: '2 séries de 35 a 40 segundos sem dor articular.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=dDITcGSZeZU',
    youtubeSearchUrl: ytSearch('Wall sit for knee pain isometric'),
  },

  // ==========================================
  // TREINO A — FORÇA EM PARES (~27 MIN)
  // ==========================================
  {
    id: 'a_leg_press',
    workoutType: 'A',
    phase: 'strength',
    order: 1,
    pairGroup: 1,
    pairCode: '1A',
    pairLabel: 'Par 1 • Quadríceps + Costas Horizontal',
    pairHint: 'Alterne 1A ↔ 1B • Descanso 60–90s entre voltas',
    name: 'Leg Press 45°',
    defaultSets: 3,
    minReps: 10,
    maxReps: 12,
    isLegExercise: true,
    tagLabel: 'Proteção Joelho',
    tagTone: 'warm',
    source: 'Laércio Refundini',
    cue: 'Pés levemente mais altos na plataforma, amplitude confortável (~90°), sem dor aguda e sem tirar o quadril do banco.',
    notes: 'Amplitude até ~90°. Só progrida carga com dor ≤ 2/10.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=adPY6cd4h58',
    youtubeSearchUrl: ytSearch('Laercio Refundini leg press 45 execucao correta'),
  },
  {
    id: 'a_remada_peito_apoiado',
    workoutType: 'A',
    phase: 'strength',
    order: 2,
    pairGroup: 1,
    pairCode: '1B',
    pairLabel: 'Par 1 • Quadríceps + Costas Horizontal',
    pairHint: 'Alterne 1A ↔ 1B • Descanso 60–90s entre voltas',
    name: 'Remada com Peito Apoiado (Pegada Neutra)',
    defaultSets: 3,
    minReps: 8,
    maxReps: 12,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Blindagem Escápula',
    tagTone: 'calm',
    source: 'Laércio Refundini',
    cue: 'Peito firme no apoio da máquina, puxe fechando as escápulas para baixo e para trás — zero encolhimento de trapézio.',
    notes: 'Excelente para postura de computador sem sobrecarregar lombar.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=QyvIEdEHzHc',
    youtubeSearchUrl: ytSearch('Como fazer remada maquina peito apoiado execucao'),
  },
  {
    id: 'a_supino_inclinado_halteres',
    workoutType: 'A',
    phase: 'strength',
    order: 3,
    pairGroup: 2,
    pairCode: '2A',
    pairLabel: 'Par 2 • Peito Seguro + Posterior sem Tração',
    pairHint: 'Zero Stiff pendurado nos braços • Escápula protegida',
    name: 'Supino Inclinado com Halteres (30°)',
    defaultSets: 3,
    minReps: 8,
    maxReps: 12,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Plano Escapular',
    tagTone: 'calm',
    source: 'Laércio Refundini',
    cue: 'Banco inclinado leve (15–30°), pegada neutra/45° e cotovelos ligeiramente à frente do tronco para proteger o ombro.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=UwN7yfCwsYk',
    youtubeSearchUrl: ytSearch('Laercio Refundini supino inclinado halteres execucao'),
  },
  {
    id: 'a_cadeira_flexora',
    workoutType: 'A',
    phase: 'strength',
    order: 4,
    pairGroup: 2,
    pairCode: '2B',
    pairLabel: 'Par 2 • Peito Seguro + Posterior sem Tração',
    pairHint: 'Zero Stiff pendurado nos braços • Escápula protegida',
    name: 'Cadeira Flexora (ou Mesa Flexora)',
    defaultSets: 3,
    minReps: 10,
    maxReps: 12,
    isLegExercise: true,
    tagLabel: 'Substitui Stiff',
    tagTone: 'accent',
    source: 'Laércio Refundini',
    cue: 'Fortalece posterior de coxa com 0% de tração pendurada na espinha da escápula. Controle bem a fase excêntrica.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=pTUfuTLoTQU',
    youtubeSearchUrl: ytSearch('Laercio Refundini cadeira flexora execucao correta'),
  },
  {
    id: 'a_face_pull',
    workoutType: 'A',
    phase: 'strength',
    order: 5,
    pairGroup: 3,
    pairCode: '3A',
    pairLabel: 'Par 3 • Postura Escapular + Core',
    pairHint: '2 a 3 séries limpas • foco total em controle',
    name: 'Face Pull na Polia (Leve)',
    defaultSets: 2,
    minReps: 12,
    maxReps: 15,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Postura',
    tagTone: 'calm',
    source: 'Squat University',
    cue: 'Puxe leve na direção da testa com ombros baixos. Se rotação externa incomodar hoje, troque por Crucifixo Inverso na máquina.',
    notes: 'Sem pressa e sem encolher os ombros.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=jvwPfCguVQM',
    youtubeSearchUrl: ytSearch('Face pull na polia corda execucao correta'),
  },
  {
    id: 'a_dead_bug',
    workoutType: 'A',
    phase: 'strength',
    order: 6,
    pairGroup: 3,
    pairCode: '3B',
    pairLabel: 'Par 3 • Postura Escapular + Core',
    pairHint: '2 a 3 séries limpas • foco total em controle',
    name: 'Dead Bug Controlado',
    defaultSets: 2,
    minReps: 8,
    maxReps: 8,
    isLegExercise: false,
    tagLabel: 'Core & Lombar',
    tagTone: 'accent',
    source: 'Squat University',
    cue: 'Lombar colada no colchonete o tempo todo. Solte o ar devagar ao estender braço e perna opostos.',
    notes: '8 repetições por lado (peso corporal).',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=0XVbn86Btj0',
    youtubeSearchUrl: ytSearch('Squat University dead bug core stability'),
  },

  // ==========================================
  // TREINO B — PRÉ-HAB (SQUAT UNIVERSITY • 6 MIN)
  // ==========================================
  {
    id: 'b_prehab_open_book',
    workoutType: 'B',
    phase: 'prehab',
    order: 1,
    name: 'Open Book (Rotação Torácica)',
    defaultSets: 1,
    minReps: 8,
    maxReps: 8,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Mobilidade Torácica',
    tagTone: 'calm',
    source: 'Squat University',
    cue: 'Deitado de lado com joelhos dobrados, abra o braço devagar acompanhando com o olhar para soltar peitoral e torácica.',
    notes: '8 repetições lentas por lado.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=peeW19ofFUg',
    youtubeSearchUrl: ytSearch('Thoracic Rotation Open Book mobility'),
  },
  {
    id: 'b_prehab_rotacao_externa',
    workoutType: 'B',
    phase: 'prehab',
    order: 2,
    name: 'Rotação Externa na Polia (Arco Curto)',
    defaultSets: 2,
    minReps: 12,
    maxReps: 12,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Manguito Seguro',
    tagTone: 'calm',
    source: 'Squat University',
    cue: 'Toalha dobrada entre cotovelo e costela. Carga bem leve, apenas na amplitude 100% sem dor (ou Band Pull-Apart).',
    notes: '2 séries de 12 por lado — foco em estabilidade, não peso.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=ci727TUmr80',
    youtubeSearchUrl: ytSearch('Cable External Rotation shoulder rotator cuff'),
  },
  {
    id: 'b_prehab_touchdown',
    workoutType: 'B',
    phase: 'prehab',
    order: 3,
    name: 'Touchdown Squat em Step Baixo',
    defaultSets: 2,
    minReps: 8,
    maxReps: 8,
    isLegExercise: true,
    tagLabel: 'Estabilidade Joelho',
    tagTone: 'warm',
    source: 'Squat University',
    cue: 'Desça devagar tocando o calcanhar no chão e mantendo o joelho alinhado com o 2º dedo do pé (sem cair para dentro).',
    notes: '2 séries de 8 por lado em step baixo, controle total.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=Nj6c9ELsquY',
    youtubeSearchUrl: ytSearch('Squat University touchdown squat knee pain'),
  },

  // ==========================================
  // TREINO B — FORÇA EM PARES (~27 MIN)
  // ==========================================
  {
    id: 'b_elevacao_pelvica',
    workoutType: 'B',
    phase: 'strength',
    order: 1,
    pairGroup: 1,
    pairCode: '1A',
    pairLabel: 'Par 1 • Glúteo/Posterior + Costas Vertical',
    pairHint: 'Alterne 1A ↔ 1B • Descanso 60–90s entre voltas',
    name: 'Elevação Pélvica na Máquina (Hip Thrust)',
    defaultSets: 3,
    minReps: 8,
    maxReps: 12,
    isLegExercise: true,
    tagLabel: 'Zero Tração Ombro',
    tagTone: 'accent',
    source: 'Laércio Refundini',
    cue: 'Segure 1 segundo no topo contraindo glúteo sem hiperestender a lombar. Zero peso pendurado nos ombros.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=np35bxrQqRI',
    youtubeSearchUrl: ytSearch('Elevacao pelvica hip thrust execucao correta'),
  },
  {
    id: 'b_puxada_neutra',
    workoutType: 'B',
    phase: 'strength',
    order: 2,
    pairGroup: 1,
    pairCode: '1B',
    pairLabel: 'Par 1 • Glúteo/Posterior + Costas Vertical',
    pairHint: 'Alterne 1A ↔ 1B • Descanso 60–90s entre voltas',
    name: 'Puxada Frontal Pegada Neutra',
    defaultSets: 3,
    minReps: 8,
    maxReps: 12,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Blindagem Escápula',
    tagTone: 'calm',
    source: 'Laércio Refundini',
    cue: 'Use triângulo ou barra neutra. Inicie deprimindo as escápulas para baixo antes de puxar os cotovelos.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=vUu_4jBxM1c',
    youtubeSearchUrl: ytSearch('Laercio Refundini puxada triangulo pegada neutra'),
  },
  {
    id: 'b_box_squat',
    workoutType: 'B',
    phase: 'strength',
    order: 3,
    pairGroup: 2,
    pairCode: '2A',
    pairLabel: 'Par 2 • Joelho Funcional + Ombro Seguro',
    pairHint: 'Amplitude confortável e empurrada no plano escapular',
    name: 'Agachamento no Banco (Box Squat)',
    defaultSets: 3,
    minReps: 10,
    maxReps: 12,
    isLegExercise: true,
    tagLabel: 'Proteção Joelho',
    tagTone: 'warm',
    source: 'Squat University',
    cue: 'Sente com controle sem despencar no banco, joelhos seguindo a linha dos pés. Progrida carga só com dor ≤ 2/10.',
    notes: 'Altura confortável sem agachamento profundo.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=rRihE4weYg4',
    youtubeSearchUrl: ytSearch('Squat University How to Box Squat'),
  },
  {
    id: 'b_desenvolvimento_escapular',
    workoutType: 'B',
    phase: 'strength',
    order: 4,
    pairGroup: 2,
    pairCode: '2B',
    pairLabel: 'Par 2 • Joelho Funcional + Ombro Seguro',
    pairHint: 'Amplitude confortável e empurrada no plano escapular',
    name: 'Desenvolvimento no Plano Escapular',
    defaultSets: 3,
    minReps: 8,
    maxReps: 12,
    isLegExercise: false,
    isScapulaSensitive: true,
    tagLabel: 'Plano Escapular',
    tagTone: 'calm',
    source: 'Laércio Refundini',
    cue: 'Halteres sentado ou máquina convergente com pegada neutra e cotovelos 30° à frente do corpo (muito mais seguro pro ombro).',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=6SbZlzMXYoI',
    youtubeSearchUrl: ytSearch('Laercio Refundini desenvolvimento halteres ombro'),
  },
  {
    id: 'b_cadeira_abdutora',
    workoutType: 'B',
    phase: 'strength',
    order: 5,
    pairGroup: 3,
    pairCode: '3A',
    pairLabel: 'Par 3 • Estabilidade de Quadril + Core Lateral',
    pairHint: 'Base de longevidade articular • controle total',
    name: 'Cadeira Abdutora',
    defaultSets: 2,
    minReps: 12,
    maxReps: 15,
    isLegExercise: true,
    tagLabel: 'Estabiliza Patela',
    tagTone: 'warm',
    source: 'Squat University',
    cue: 'Tronco firme, movimento controlado sem tranco. Fortalece o glúteo médio, que estabiliza o alinhamento do joelho.',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=e2gmqTG1OgQ',
    youtubeSearchUrl: ytSearch('Como fazer cadeira abdutora execucao correta'),
  },
  {
    id: 'b_prancha_lateral',
    workoutType: 'B',
    phase: 'strength',
    order: 6,
    pairGroup: 3,
    pairCode: '3B',
    pairLabel: 'Par 3 • Estabilidade de Quadril + Core Lateral',
    pairHint: 'Base de longevidade articular • controle total',
    name: 'Prancha Lateral (ou Pallof Press)',
    defaultSets: 2,
    minReps: 30,
    maxReps: 40,
    unit: 'seconds',
    isLegExercise: false,
    tagLabel: 'McGill Core',
    tagTone: 'accent',
    source: 'Squat University',
    cue: 'Alinhe ombro, quadril e tornozelo (ou faça com joelhos dobrados para começar). Sem deixar o quadril cair.',
    notes: '30 a 40 segundos por lado (ou Pallof Press 10/lado).',
    defaultVideoUrl: 'https://www.youtube.com/watch?v=VAPN4CmUWqk',
    youtubeSearchUrl: ytSearch('McGill Big 3 Side Plank core stability'),
  },
];

export const DEFAULT_SETTINGS: AppProgramSettings = {
  programVersion: CURRENT_PROGRAM_VERSION,
  startDate: new Date().toISOString().split('T')[0],
  currentWeek: 1,
  restTimerDurationSeconds: 75,
  vibrationEnabled: true,
  soundEnabled: true,
  userAge: 39,
  userGender: 'male',
  targetWeightKg: 75,
  targetBodyFatPercent: 15,
};

export const INITIAL_ASSESSMENT: BodyAssessment = {
  id: 'assessment_initial',
  date: new Date().toISOString().split('T')[0],
  isQuickCheck: false,
  age: 39,
  gender: 'male',
  weightKg: 80,
  bodyFatPercent: 23,
  fatMassKg: 18.4,
  leanMassKg: 61.6,
  notes: 'Avaliação Inicial do Programa Full Body Longevidade.',
};

/**
 * IndexedDB Wrapper with Promise API and LocalStorage fallback
 */
class StorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private async getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not supported'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
        if (!db.objectStoreNames.contains('exercises')) {
          db.createObjectStore('exercises', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('workouts')) {
          db.createObjectStore('workouts', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('assessments')) {
          db.createObjectStore('assessments', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  private async clearExercises(): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('exercises', 'readwrite');
        const store = tx.objectStore('exercises');
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.removeItem('fb_exercises');
    }
  }

  // Initialize defaults and auto-migrate v1 (ABC) -> v2 (Full Body A/B Longevidade) without losing workouts/assessments
  async initializeDefaults(): Promise<void> {
    try {
      const settings = await this.getSettings();
      const exercises = await this.getAllExercises();
      const needsProgramMigration =
        !settings?.programVersion ||
        settings.programVersion < CURRENT_PROGRAM_VERSION ||
        exercises.length === 0 ||
        exercises.some((e) => !e.phase || !e.source || !e.defaultVideoUrl);

      if (needsProgramMigration) {
        // Preserve any custom video URLs matched by exercise name
        const savedVideosByName = new Map<string, string>();
        for (const oldEx of exercises) {
          if (oldEx.customVideoUrl) {
            savedVideosByName.set(oldEx.name.toLowerCase(), oldEx.customVideoUrl);
          }
        }

        await this.clearExercises();
        for (const ex of DEFAULT_EXERCISES) {
          const customVideoUrl = savedVideosByName.get(ex.name.toLowerCase());
          await this.saveExercise(customVideoUrl ? { ...ex, customVideoUrl } : ex);
        }

        await this.saveSettings({
          ...DEFAULT_SETTINGS,
          ...settings,
          programVersion: CURRENT_PROGRAM_VERSION,
        });
      }

      const assessments = await this.getAllAssessments();
      if (assessments.length === 0) {
        await this.saveAssessment(INITIAL_ASSESSMENT);
      }
    } catch (e) {
      console.warn('Using LocalStorage fallback for initialization', e);
      const rawSettings = localStorage.getItem('fb_settings');
      const parsedSettings = rawSettings ? JSON.parse(rawSettings) : null;
      if (!parsedSettings || (parsedSettings.programVersion || 0) < CURRENT_PROGRAM_VERSION) {
        localStorage.setItem(
          'fb_settings',
          JSON.stringify({ ...DEFAULT_SETTINGS, ...parsedSettings, programVersion: CURRENT_PROGRAM_VERSION })
        );
        localStorage.setItem('fb_exercises', JSON.stringify(DEFAULT_EXERCISES));
      }
      if (!localStorage.getItem('fb_assessments')) {
        localStorage.setItem('fb_assessments', JSON.stringify([INITIAL_ASSESSMENT]));
      }
    }
  }

  // Settings
  async getSettings(): Promise<AppProgramSettings> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('settings', 'readonly');
        const store = tx.objectStore('settings');
        const req = store.get('current');
        req.onsuccess = () => resolve(req.result || DEFAULT_SETTINGS);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const stored = localStorage.getItem('fb_settings');
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    }
  }

  async saveSettings(settings: AppProgramSettings): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('settings', 'readwrite');
        const store = tx.objectStore('settings');
        const req = store.put(settings, 'current');
        req.onsuccess = () => {
          localStorage.setItem('fb_settings', JSON.stringify(settings));
          resolve();
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.setItem('fb_settings', JSON.stringify(settings));
    }
  }

  // Exercises
  async getAllExercises(): Promise<ExerciseDefinition[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('exercises', 'readonly');
        const store = tx.objectStore('exercises');
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      const stored = localStorage.getItem('fb_exercises');
      return stored ? JSON.parse(stored) : DEFAULT_EXERCISES;
    }
  }

  async saveExercise(exercise: ExerciseDefinition): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('exercises', 'readwrite');
        const store = tx.objectStore('exercises');
        const req = store.put(exercise);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.getAllExercises();
      const idx = list.findIndex((e) => e.id === exercise.id);
      if (idx >= 0) list[idx] = exercise;
      else list.push(exercise);
      localStorage.setItem('fb_exercises', JSON.stringify(list));
    }
  }

  // Workouts
  async getAllWorkouts(): Promise<WorkoutSession[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('workouts', 'readonly');
        const store = tx.objectStore('workouts');
        const req = store.getAll();
        req.onsuccess = () => {
          const res = (req.result || []) as WorkoutSession[];
          res.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          resolve(res);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const stored = localStorage.getItem('fb_workouts');
      return stored ? JSON.parse(stored) : [];
    }
  }

  async saveWorkout(workout: WorkoutSession): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('workouts', 'readwrite');
        const store = tx.objectStore('workouts');
        const req = store.put(workout);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.getAllWorkouts();
      const idx = list.findIndex((w) => w.id === workout.id);
      if (idx >= 0) list[idx] = workout;
      else list.push(workout);
      localStorage.setItem('fb_workouts', JSON.stringify(list));
    }
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('workouts', 'readwrite');
        const store = tx.objectStore('workouts');
        const req = store.delete(workoutId);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.getAllWorkouts();
      const updated = list.filter((w) => w.id !== workoutId);
      localStorage.setItem('fb_workouts', JSON.stringify(updated));
    }
  }

  // Assessments
  async getAllAssessments(): Promise<BodyAssessment[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('assessments', 'readonly');
        const store = tx.objectStore('assessments');
        const req = store.getAll();
        req.onsuccess = () => {
          const res = (req.result || []) as BodyAssessment[];
          res.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          resolve(res);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const stored = localStorage.getItem('fb_assessments');
      return stored ? JSON.parse(stored) : [INITIAL_ASSESSMENT];
    }
  }

  async saveAssessment(assessment: BodyAssessment): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('assessments', 'readwrite');
        const store = tx.objectStore('assessments');
        const req = store.put(assessment);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.getAllAssessments();
      const idx = list.findIndex((a) => a.id === assessment.id);
      if (idx >= 0) list[idx] = assessment;
      else list.push(assessment);
      localStorage.setItem('fb_assessments', JSON.stringify(list));
    }
  }

  async deleteAssessment(assessmentId: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('assessments', 'readwrite');
        const store = tx.objectStore('assessments');
        const req = store.delete(assessmentId);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      const list = await this.getAllAssessments();
      const updated = list.filter((a) => a.id !== assessmentId);
      localStorage.setItem('fb_assessments', JSON.stringify(updated));
    }
  }

  // Backup and Restore
  async exportFullBackup(): Promise<string> {
    const settings = await this.getSettings();
    const exercises = await this.getAllExercises();
    const workoutHistory = await this.getAllWorkouts();
    const assessments = await this.getAllAssessments();

    const data: AppBackupData = {
      version: CURRENT_PROGRAM_VERSION,
      exportDate: new Date().toISOString(),
      settings,
      exercises,
      workoutHistory,
      assessments,
    };

    return JSON.stringify(data, null, 2);
  }

  async importFullBackup(jsonContent: string): Promise<void> {
    const data: AppBackupData = JSON.parse(jsonContent);
    if (!data.settings) {
      throw new Error('Arquivo de backup inválido.');
    }

    await this.saveSettings({
      ...DEFAULT_SETTINGS,
      ...data.settings,
      programVersion: CURRENT_PROGRAM_VERSION,
    });

    if (Array.isArray(data.exercises) && data.exercises.every((e) => e.phase && e.source)) {
      const defaultsById = new Map(DEFAULT_EXERCISES.map((d) => [d.id, d]));
      await this.clearExercises();
      for (const ex of data.exercises) {
        const def = defaultsById.get(ex.id);
        await this.saveExercise({
          ...ex,
          defaultVideoUrl: ex.defaultVideoUrl || def?.defaultVideoUrl || '',
        });
      }
    }

    if (Array.isArray(data.workoutHistory)) {
      for (const w of data.workoutHistory) {
        await this.saveWorkout(w);
      }
    }

    if (Array.isArray(data.assessments)) {
      for (const a of data.assessments) {
        await this.saveAssessment(a);
      }
    }
  }
}

export const storage = new StorageService();

/**
 * Periodization Helper (Laércio Refundini + Regra Articular Squat University)
 * Semanas 1-2: Retomada & Técnica (2 séries principais, RIR 2-3)
 * Semanas 3-6 e 8-12: Progressão Dupla (3 séries principais, RIR 1-2)
 * Semana 7: Deload articular (metade das séries)
 */
export function getPeriodizationRules(weekNumber: number) {
  const isDeload = weekNumber === 7;
  const isInitialRamp = weekNumber <= 2;

  let phaseTitle = 'Progressão Dupla';
  let phaseBadge = 'RIR 1–2';
  let rirText =
    '3 séries nos principais (1–2 reps de reserva). Só suba carga ao bater o teto de reps com técnica limpa e dor ≤ 2/10.';

  if (isInitialRamp) {
    phaseTitle = 'Retomada & Técnica';
    phaseBadge = 'RIR 2–3';
    rirText =
      'Adaptação inteligente: 2 séries nos principais sobrando 2–3 repetições. Foco total em execução limpa e zero dor articular.';
  } else if (isDeload) {
    phaseTitle = 'Semana de Deload';
    phaseBadge = 'Recuperação';
    rirText =
      'Metade das séries habituais para consolidar tendões, escápula e joelho antes da reta final do ciclo.';
  }

  return {
    isDeload,
    isInitialRamp,
    phaseTitle,
    phaseBadge,
    rirText,
    calculateSetsForExercise: (baseSets: number): number => {
      if (isDeload) {
        return Math.max(1, Math.floor(baseSets / 2));
      }
      if (isInitialRamp) {
        return Math.min(2, baseSets);
      }
      return baseSets;
    },
  };
}

/**
 * YouTube Helpers
 * Extracts video ID, thumbnail URL, and privacy-enhanced embed URL (youtube-nocookie.com)
 */
export function getYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  try {
    const trimmed = url.trim();
    const regExp =
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/;
    const match = trimmed.match(regExp);
    if (match && match[1]) {
      return match[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function getYouTubeThumbnailUrl(url?: string): string | null {
  const id = getYouTubeVideoId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function getYouTubeEmbedUrl(url?: string, autoplay = false): string | null {
  const id = getYouTubeVideoId(url);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${
    autoplay ? '&autoplay=1' : ''
  }`;
}

/**
 * Alternates Full Body A <-> B (producing A-B-A / B-A-B across 3x/week)
 */
export function getNextWorkoutType(lastWorkoutType?: HistoricalWorkoutType): WorkoutType {
  if (lastWorkoutType === 'A') return 'B';
  return 'A';
}
