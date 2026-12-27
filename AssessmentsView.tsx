import React, { useState } from 'react';
import { Plus, Trash2, Camera, X, Check } from 'lucide-react';
import { AppProgramSettings, BodyAssessment, WorkoutSession } from './types';

interface AssessmentsViewProps {
  assessments: BodyAssessment[];
  workouts: WorkoutSession[];
  settings: AppProgramSettings;
  onSaveAssessment: (assessment: BodyAssessment) => void;
  onDeleteAssessment: (id: string) => void;
  onDeleteWorkout: (id: string) => void;
}

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  assessments,
  workouts,
  settings,
  onSaveAssessment,
  onDeleteAssessment,
  onDeleteWorkout,
}) => {
  const [subtab, setSubtab] = useState<'joints' | 'measures'>('joints');

  // Body assessment form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState<'QUICK' | 'FULL'>('QUICK');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [weightKg, setWeightKg] = useState('80');
  const [bodyFatPercent, setBodyFatPercent] = useState('');
  const [waistUmbigo, setWaistUmbigo] = useState('');
  const [chest, setChest] = useState('');
  const [shoulders, setShoulders] = useState('');
  const [thigh, setThigh] = useState('');
  const [notes, setNotes] = useState('');
  const [photoFront, setPhotoFront] = useState<string | undefined>(undefined);

  const completedWorkouts = [...workouts]
    .filter((w) => w.completed)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Chronological last 8 sessions for the joint pain trend chart
  const chartSessions = [...completedWorkouts]
    .filter((w) => typeof w.kneePainLevel === 'number' || typeof w.scapulaPainLevel === 'number')
    .slice(0, 8)
    .reverse();

  const avgDurationMin =
    completedWorkouts.length > 0
      ? Math.round(
          completedWorkouts.reduce((acc, w) => acc + w.durationSeconds, 0) /
            completedWorkouts.length /
            60
        )
      : 0;

  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latestAssessment = sortedAssessments[0];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoFront(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmitAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightKg);
    if (!w || isNaN(w)) return;

    const isQuick = formType === 'QUICK';
    const bf = !isQuick && bodyFatPercent ? parseFloat(bodyFatPercent) : undefined;
    const fatMass = bf ? Number(((w * bf) / 100).toFixed(1)) : undefined;
    const leanMass = bf && fatMass !== undefined ? Number((w - fatMass).toFixed(1)) : undefined;

    onSaveAssessment({
      id: `assessment_${Date.now()}`,
      date,
      isQuickCheck: isQuick,
      age: settings.userAge,
      gender: settings.userGender,
      weightKg: w,
      bodyFatPercent: bf,
      fatMassKg: fatMass,
      leanMassKg: leanMass,
      waistUmbigo: waistUmbigo ? parseFloat(waistUmbigo) : undefined,
      chest: !isQuick && chest ? parseFloat(chest) : undefined,
      shoulders: !isQuick && shoulders ? parseFloat(shoulders) : undefined,
      thigh: !isQuick && thigh ? parseFloat(thigh) : undefined,
      notes: notes.trim() || undefined,
      photos: photoFront ? { front: photoFront } : undefined,
    });

    setIsFormOpen(false);
    setNotes('');
    setPhotoFront(undefined);
  };

  // Build SVG polyline points (y: 0 -> 95, 10 -> 15)
  const toY = (pain: number) => 95 - Math.max(0, Math.min(10, pain)) * 8;
  const toX = (idx: number, total: number) => {
    if (total <= 1) return 156;
    return 34 + (idx / (total - 1)) * 246;
  };

  const scapulaPoints = chartSessions
    .map((s, i) => `${toX(i, chartSessions.length)},${toY(s.scapulaPainLevel ?? 0)}`)
    .join(' ');
  const kneePoints = chartSessions
    .map((s, i) => `${toX(i, chartSessions.length)},${toY(s.kneePainLevel ?? 0)}`)
    .join(' ');

  return (
    <div className="space-y-4 pb-28">
      {/* Sub-tab Switcher */}
      <div
        className="rounded-2xl p-1 grid grid-cols-2 gap-1 border"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={() => setSubtab('joints')}
          className="tap-btn py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          style={
            subtab === 'joints'
              ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
              : { backgroundColor: 'transparent', color: 'var(--muted)' }
          }
        >
          Articulações & Ritmo
        </button>
        <button
          type="button"
          onClick={() => setSubtab('measures')}
          className="tap-btn py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          style={
            subtab === 'measures'
              ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
              : { backgroundColor: 'transparent', color: 'var(--muted)' }
          }
        >
          Medidas Corporais
        </button>
      </div>

      {/* ========================================= */}
      {/* TAB 1: ARTICULAÇÕES & RITMO (LONGEVIDADE) */}
      {/* ========================================= */}
      {subtab === 'joints' && (
        <div className="space-y-4">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <div
              className="rounded-[22px] p-4 border"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
                Treinos concluídos
              </div>
              <div className="text-2xl font-bold tabular mt-1" style={{ color: 'var(--text)' }}>
                {completedWorkouts.length}
              </div>
            </div>
            <div
              className="rounded-[22px] p-4 border"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
                Duração média
              </div>
              <div className="text-2xl font-bold tabular mt-1" style={{ color: 'var(--text)' }}>
                {avgDurationMin > 0 ? `${avgDurationMin} min` : '—'}
              </div>
            </div>
          </div>

          {/* Joint Pain Trend Card */}
          <div
            className="rounded-[24px] p-4 border space-y-3"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                  Tendência de Dor (0–10)
                </h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Escápula/Ombro e Joelho nas últimas sessões
                </p>
              </div>
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                Meta ≤ 3/10
              </span>
            </div>

            {chartSessions.length > 0 ? (
              <>
                <svg viewBox="0 0 300 110" className="w-full h-32">
                  {/* Safe Zone Band (0–3) */}
                  <rect
                    x="24"
                    y={toY(3)}
                    width="264"
                    height={95 - toY(3)}
                    rx="6"
                    fill="var(--accent-soft)"
                  />
                  <text x="30" y="90" fontSize="10" fill="var(--accent)">
                    Zona segura (0–3)
                  </text>
                  <line
                    x1="24"
                    y1={toY(7)}
                    x2="288"
                    y2={toY(7)}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="24"
                    y1={toY(3)}
                    x2="288"
                    y2={toY(3)}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />
                  <text x="6" y={toY(7) + 4} fontSize="10" fill="var(--subtle)">
                    7
                  </text>
                  <text x="6" y={toY(3) + 4} fontSize="10" fill="var(--subtle)">
                    3
                  </text>
                  <text x="6" y="98" fontSize="10" fill="var(--subtle)">
                    0
                  </text>

                  {chartSessions.length > 1 && (
                    <>
                      <polyline
                        fill="none"
                        stroke="var(--warm)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={scapulaPoints}
                      />
                      <polyline
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={kneePoints}
                      />
                    </>
                  )}

                  {chartSessions.map((s, i) => (
                    <g key={s.id}>
                      <circle
                        cx={toX(i, chartSessions.length)}
                        cy={toY(s.scapulaPainLevel ?? 0)}
                        r="4"
                        fill="var(--warm)"
                      />
                      <circle
                        cx={toX(i, chartSessions.length)}
                        cy={toY(s.kneePainLevel ?? 0)}
                        r="4"
                        fill="var(--accent)"
                      />
                    </g>
                  ))}
                </svg>

                <div className="flex items-center gap-4 text-xs pt-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--warm)' }}
                    />
                    <span style={{ color: 'var(--muted)' }}>
                      Escápula:{' '}
                      <strong style={{ color: 'var(--text)' }}>
                        {chartSessions[chartSessions.length - 1].scapulaPainLevel ?? 0}/10
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                    <span style={{ color: 'var(--muted)' }}>
                      Joelho:{' '}
                      <strong style={{ color: 'var(--text)' }}>
                        {chartSessions[chartSessions.length - 1].kneePainLevel ?? 0}/10
                      </strong>
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div
                className="rounded-2xl p-5 text-center text-xs"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              >
                Conclua seu primeiro treino A ou B e registre o check-in articular no final — o
                gráfico de evolução de Escápula e Joelho aparecerá aqui automaticamente.
              </div>
            )}
          </div>

          {/* Session History */}
          <div
            className="rounded-[24px] p-4 border space-y-3"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
              Sessões registradas
            </h3>

            {completedWorkouts.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Nenhum treino concluído ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {completedWorkouts.slice(0, 15).map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs"
                    style={{ backgroundColor: 'var(--surface-2)' }}
                  >
                    <div className="min-w-0">
                      <div className="font-bold" style={{ color: 'var(--text)' }}>
                        Treino {w.workoutType} • Semana {w.weekNumber}
                      </div>
                      <div className="mt-0.5 tabular" style={{ color: 'var(--subtle)' }}>
                        {w.date.split('T')[0]} • {Math.max(1, Math.round(w.durationSeconds / 60))}{' '}
                        min
                      </div>
                      {w.notes && (
                        <div className="mt-1 truncate" style={{ color: 'var(--muted)' }}>
                          "{w.notes}"
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="text-right tabular">
                        <div className="font-semibold" style={{ color: 'var(--accent)' }}>
                          Esc {w.scapulaPainLevel ?? '—'} • Joe {w.kneePainLevel ?? '—'}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--subtle)' }}>
                          {w.warmupCompleted ? 'Pré-Hab ✓' : 'Sem pré-hab'}
                          {w.finisherCompleted ? ' • Bike ✓' : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteWorkout(w.id)}
                        className="p-2 rounded-xl cursor-pointer"
                        style={{ color: 'var(--subtle)' }}
                        title="Excluir treino"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* TAB 2: MEDIDAS CORPORAIS (CALMO/OPCIONAL) */}
      {/* ========================================= */}
      {subtab === 'measures' && (
        <div className="space-y-4">
          <div
            className="rounded-[24px] p-4 border space-y-3"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                  Registro Corporal (Opcional)
                </h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  Acompanhamento tranquilo e 100% privado no seu celular
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(true)}
                className="tap-btn px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 flex-shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar</span>
              </button>
            </div>

            {latestAssessment && (
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="rounded-2xl p-3.5"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Último peso
                  </div>
                  <div className="text-xl font-bold tabular mt-0.5" style={{ color: 'var(--text)' }}>
                    {latestAssessment.weightKg}{' '}
                    <span className="text-xs font-normal" style={{ color: 'var(--subtle)' }}>
                      kg
                    </span>
                  </div>
                </div>
                <div
                  className="rounded-2xl p-3.5"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    Cintura (umbigo)
                  </div>
                  <div className="text-xl font-bold tabular mt-0.5" style={{ color: 'var(--text)' }}>
                    {latestAssessment.waistUmbigo ?? '—'}
                    {latestAssessment.waistUmbigo && (
                      <span className="text-xs font-normal" style={{ color: 'var(--subtle)' }}>
                        {' '}
                        cm
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Assessment History */}
          <div className="space-y-2.5">
            {sortedAssessments.map((a) => (
              <div
                key={a.id}
                className="rounded-[22px] p-4 border space-y-2"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold tabular" style={{ color: 'var(--text)' }}>
                        {a.date}
                      </span>
                      <span
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
                      >
                        {a.isQuickCheck ? 'Rápido' : 'Completo'}
                      </span>
                    </div>
                    <div className="text-xs mt-1 tabular" style={{ color: 'var(--muted)' }}>
                      Peso: <strong style={{ color: 'var(--text)' }}>{a.weightKg} kg</strong>
                      {a.waistUmbigo ? ` • Cintura: ${a.waistUmbigo} cm` : ''}
                      {a.bodyFatPercent ? ` • Gordura: ${a.bodyFatPercent}%` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAssessment(a.id)}
                    className="p-2 rounded-xl cursor-pointer"
                    style={{ color: 'var(--subtle)' }}
                    title="Excluir avaliação"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {a.notes && (
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {a.notes}
                  </p>
                )}

                {a.photos?.front && (
                  <img
                    src={a.photos.front}
                    alt="Registro corporal"
                    className="w-24 h-24 object-cover rounded-xl border"
                    style={{ borderColor: 'var(--border)' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Assessment Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3"
          style={{ backgroundColor: 'rgba(27,33,30,0.45)', backdropFilter: 'blur(4px)' }}
        >
          <form
            onSubmit={handleSubmitAssessment}
            className="w-full max-w-md rounded-[28px] p-5 space-y-4 shadow-2xl border max-h-[90vh] overflow-y-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Novo Registro Corporal</h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="rounded-xl p-1 grid grid-cols-2 gap-1"
              style={{ backgroundColor: 'var(--surface-2)' }}
            >
              {(['QUICK', 'FULL'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormType(t)}
                  className="py-2 rounded-lg text-xs font-semibold cursor-pointer"
                  style={
                    formType === t
                      ? { backgroundColor: 'var(--surface)', color: 'var(--text)' }
                      : { color: 'var(--muted)' }
                  }
                >
                  {t === 'QUICK' ? 'Rápido (Peso/Cintura)' : 'Completo'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                  Data
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 border"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                  Peso (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 border"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                  Cintura (cm)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={waistUmbigo}
                  onChange={(e) => setWaistUmbigo(e.target.value)}
                  placeholder="Opcional"
                  className="w-full rounded-xl px-3 py-2.5 border"
                  style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                />
              </div>
              {formType === 'FULL' && (
                <>
                  <div>
                    <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                      % Gordura
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={bodyFatPercent}
                      onChange={(e) => setBodyFatPercent(e.target.value)}
                      placeholder="Opcional"
                      className="w-full rounded-xl px-3 py-2.5 border"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                      Peito (cm)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={chest}
                      onChange={(e) => setChest(e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 border"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                      Ombros (cm)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={shoulders}
                      onChange={(e) => setShoulders(e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 border"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="font-semibold block mb-1" style={{ color: 'var(--muted)' }}>
                      Coxa (cm)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={thigh}
                      onChange={(e) => setThigh(e.target.value)}
                      className="w-full rounded-xl px-3 py-2.5 border"
                      style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
                    />
                  </div>
                </>
              )}
            </div>

            {formType === 'FULL' && (
              <label
                className="flex items-center justify-center gap-2 py-3 rounded-2xl border text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
              >
                <Camera className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <span>{photoFront ? 'Foto anexada ✓' : 'Anexar foto local (opcional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações..."
              className="w-full rounded-2xl p-3 text-xs border resize-none"
              style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
            />

            <button
              type="submit"
              className="tap-btn w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              <Check className="w-4 h-4" />
              <span>Salvar registro</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
