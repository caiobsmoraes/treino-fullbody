import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';

interface ChondromalaciaAlertProps {
  compact?: boolean;
  variant?: 'knee' | 'scapula' | 'both';
}

export const ChondromalaciaAlert: React.FC<ChondromalaciaAlertProps> = ({
  compact = false,
  variant = 'knee',
}) => {
  const [expanded, setExpanded] = useState(!compact);

  const isScapula = variant === 'scapula';
  const title =
    variant === 'both'
      ? 'Proteção de Escápula & Joelho'
      : isScapula
      ? 'Blindagem da Escápula & Ombro'
      : 'Proteção do Joelho (Condromalácia)';

  return (
    <div
      className="rounded-2xl p-3.5 text-xs transition"
      style={{
        backgroundColor: isScapula ? 'var(--calm-soft)' : 'var(--warm-soft)',
        color: 'var(--text)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-2 font-semibold"
          style={{ color: isScapula ? 'var(--calm)' : 'var(--warm)' }}
        >
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          <span>{title}</span>
        </div>
        {compact && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded-lg cursor-pointer"
            style={{ color: isScapula ? 'var(--calm)' : 'var(--warm)' }}
            aria-label="Expandir orientação articular"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-2 leading-relaxed space-y-1" style={{ color: 'var(--muted)' }}>
          {variant !== 'scapula' && (
            <p>
              <strong style={{ color: 'var(--text)' }}>Joelho:</strong> dor tolerável até{' '}
              <strong style={{ color: 'var(--text)' }}>3/10</strong> que some em 24h. Evite
              agachamento profundo, afundo, saltos e corrida.
            </p>
          )}
          {variant !== 'knee' && (
            <p>
              <strong style={{ color: 'var(--text)' }}>Escápula:</strong> mantenha ombros longe das
              orelhas, use pegadas neutras/plano escapular e evite peso pendurado nos braços (sem Stiff).
            </p>
          )}
        </div>
      )}
    </div>
  );
};
