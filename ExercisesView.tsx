import React, { useState } from 'react';
import {
  Search,
  ExternalLink,
  Save,
  TrendingUp,
  Edit2,
  X,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ExerciseDefinition, WorkoutSession } from './types';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from './storage';
import { ChondromalaciaAlert } from './ChondromalaciaAlert';

interface ExercisesViewProps {
  exercises: ExerciseDefinition[];
  workouts: WorkoutSession[];
  onSaveExercise: (exercise: ExerciseDefinition) => void;
}

type LibraryFilter = 'ALL' | 'PREHAB' | 'A' | 'B';

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  exercises,
  workouts,
  onSaveExercise,
}) => {
  const [activeFilter, setActiveFilter] = useState<LibraryFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [historyExercise, setHistoryExercise] = useState<ExerciseDefinition | null>(null);

  const sortedExercises = [...exercises].sort((a, b) => {
    if (a.workoutType !== b.workoutType) return a.workoutType.localeCompare(b.workoutType);
    if (a.phase !== b.phase) return a.phase === 'prehab' ? -1 : 1;
    return a.order - b.order;
  });

  const filteredExercises = sortedExercises.filter((ex) => {
    const matchesFilter =
      activeFilter === 'ALL' ||
      (activeFilter === 'PREHAB' && ex.phase === 'prehab') ||
      (activeFilter === 'A' && ex.workoutType === 'A' && ex.phase === 'strength') ||
      (activeFilter === 'B' && ex.workoutType === 'B' && ex.phase === 'strength');

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.source.toLowerCase().includes(q) ||
      ex.cue.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const handleSaveVideo = (ex: ExerciseDefinition) => {
    onSaveExercise({
      ...ex,
      customVideoUrl: videoUrlInput.trim() || undefined,
    });
    setEditingVideoId(null);
    setPlayingVideoId(ex.id);
  };

  const handleResetVideo = (ex: ExerciseDefinition) => {
    onSaveExercise({
      ...ex,
      customVideoUrl: undefined,
    });
    setEditingVideoId(null);
    setPlayingVideoId(null);
  };

  const getExerciseHistory = (exerciseId: string) => {
    const entries: { date: string; maxWeight: number; setsSummary: string }[] = [];
    const sorted = [...workouts]
      .filter((w) => w.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (const w of sorted) {
      const match = w.exercises.find((e) => e.exerciseId === exerciseId);
      if (match) {
        const done = match.sets.filter((s) => s.completed);
        if (done.length > 0) {
          entries.push({
            date: w.date.split('T')[0],
            maxWeight: Math.max(...done.map((s) => s.weightKg)),
            setsSummary: done.map((s) => `${s.weightKg}kg×${s.reps}`).join(' • '),
          });
        }
      }
    }
    return entries;
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Search + Clean Filter Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--subtle)' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar exercício, Laércio ou Squat University..."
            className="w-full rounded-2xl pl-10 pr-4 py-3 text-xs border focus:outline-none"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'ALL' as LibraryFilter, label: 'Todos' },
            { id: 'PREHAB' as LibraryFilter, label: 'Pré-Hab' },
            { id: 'A' as LibraryFilter, label: 'Treino A' },
            { id: 'B' as LibraryFilter, label: 'Treino B' },
          ].map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className="tap-btn px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer"
                style={
                  active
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
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exercise Cards */}
      <div className="space-y-3">
        {filteredExercises.map((ex) => {
          const isEditing = editingVideoId === ex.id;
          const isPlaying = playingVideoId === ex.id;
          const directVideoUrl = ex.customVideoUrl || ex.defaultVideoUrl;
          const embedUrl = getYouTubeEmbedUrl(directVideoUrl, isPlaying);
          const thumbUrl = getYouTubeThumbnailUrl(directVideoUrl);
          const groupLabel =
            ex.phase === 'prehab' ? `Pré-Hab ${ex.workoutType}` : `Treino ${ex.workoutType}`;

          return (
            <div
              key={ex.id}
              className="rounded-[24px] p-4 border space-y-3"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={
                        ex.source === 'Squat University'
                          ? { backgroundColor: 'var(--calm-soft)', color: 'var(--calm)' }
                          : { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                      }
                    >
                      {ex.source}
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: 'var(--subtle)' }}>
                      {groupLabel}
                    </span>
                  </div>
                  <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
                    {ex.name}
                  </h2>
                  <div className="text-xs font-medium" style={{ color: 'var(--subtle)' }}>
                    {ex.defaultSets} séries • {ex.minReps}
                    {ex.maxReps !== ex.minReps ? `–${ex.maxReps}` : ''}{' '}
                    {ex.unit === 'seconds' ? 'seg' : 'reps'}
                  </div>
                </div>

                {ex.phase === 'strength' && (
                  <button
                    type="button"
                    onClick={() => setHistoryExercise(ex)}
                    className="tap-btn px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 flex-shrink-0 cursor-pointer"
                    style={{ backgroundColor: 'var(--surface-2)', color: 'var(--accent)' }}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Cargas</span>
                  </button>
                )}
              </div>

              {/* Execution Cue */}
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                {ex.cue}
              </p>

              {/* Exact Exercise Video Preview / On-Demand Embedded Player */}
              {embedUrl && (
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black relative">
                  {isPlaying ? (
                    <iframe
                      src={embedUrl}
                      title={`Execução: ${ex.name}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingVideoId(ex.id)}
                      className="w-full h-full relative group cursor-pointer block text-left"
                      aria-label={`Assistir vídeo de ${ex.name}`}
                    >
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt={`Vídeo demonstrativo: ${ex.name}`}
                          loading="lazy"
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition"
                        />
                      )}
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(27, 33, 30, 0.25)' }}
                      >
                        <span
                          className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition group-hover:scale-105"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                        >
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span
                        className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={{ backgroundColor: 'rgba(27, 33, 30, 0.78)', color: '#FFFFFF' }}
                      >
                        Toque para assistir aqui
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Compact Joint Reminder where relevant */}
              {ex.isLegExercise && <ChondromalaciaAlert compact variant="knee" />}

              {/* Custom YouTube URL Editor */}
              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      placeholder="Cole outro link do YouTube (watch, shorts ou youtu.be)..."
                      className="flex-1 rounded-xl px-3 py-2 text-xs border focus:outline-none"
                      style={{
                        backgroundColor: 'var(--surface-2)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveVideo(ex)}
                      className="tap-btn px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Salvar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingVideoId(null)}
                      className="tap-btn px-2.5 py-2 rounded-xl text-xs cursor-pointer"
                      style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {ex.customVideoUrl && (
                    <button
                      type="button"
                      onClick={() => handleResetVideo(ex)}
                      className="text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--muted)' }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restaurar vídeo padrão verificado</span>
                    </button>
                  )}
                </div>
              ) : (
                <div
                  className="flex items-center justify-between pt-2.5 border-t gap-2"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <a
                    href={directVideoUrl || ex.youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold flex items-center gap-1.5"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Abrir vídeo no YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingVideoId(ex.id);
                      setVideoUrlInput(ex.customVideoUrl || '');
                    }}
                    className="text-xs font-medium flex items-center gap-1 cursor-pointer"
                    style={{ color: 'var(--muted)' }}
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>{ex.customVideoUrl ? 'Editar meu link' : 'Trocar vídeo'}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Exercise Load History Modal */}
      {historyExercise && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3"
          style={{ backgroundColor: 'rgba(27,33,30,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="w-full max-w-md rounded-[28px] p-5 space-y-4 shadow-2xl border max-h-[80vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  Histórico de Cargas
                </div>
                <h3 className="text-base font-bold mt-0.5">{historyExercise.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryExercise(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const hist = getExerciseHistory(historyExercise.id);
              if (hist.length === 0) {
                return (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--muted)' }}>
                    Nenhuma sessão registrada para este exercício ainda. Assim que você concluir seu
                    primeiro treino, a progressão aparecerá aqui!
                  </p>
                );
              }
              return (
                <div className="space-y-2">
                  {hist.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl p-3 flex items-center justify-between text-xs"
                      style={{ backgroundColor: 'var(--surface-2)' }}
                    >
                      <div>
                        <div className="font-semibold tabular">{entry.date}</div>
                        <div className="mt-0.5" style={{ color: 'var(--muted)' }}>
                          {entry.setsSummary}
                        </div>
                      </div>
                      <span
                        className="font-bold tabular px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {entry.maxWeight} kg
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
