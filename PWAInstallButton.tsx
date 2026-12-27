import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="tap-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer"
        style={{
          backgroundColor: 'var(--accent-soft)',
          color: 'var(--accent)',
        }}
        title="Instalar app na tela inicial"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="tap-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer border"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--text)',
          }}
          title="Instalar no iPhone"
        >
          <Share className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          <span>iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(27,33,30,0.45)', backdropFilter: 'blur(4px)' }}
          >
            <div
              className="w-full max-w-sm rounded-[28px] p-6 shadow-2xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            >
              <div
                className="flex items-center justify-between pb-3 border-b"
                style={{ borderColor: 'var(--border)' }}
              >
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Share className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  Instalar no iPhone / iPad
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                <div
                  className="flex items-start gap-3 p-3 rounded-2xl"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <span
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    1
                  </span>
                  <p>
                    No Safari, toque no botão <strong style={{ color: 'var(--text)' }}>Compartilhar</strong> na barra inferior.
                  </p>
                </div>
                <div
                  className="flex items-start gap-3 p-3 rounded-2xl"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <span
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    2
                  </span>
                  <p>
                    Toque em <strong style={{ color: 'var(--text)' }}>"Adicionar à Tela de Início"</strong>.
                  </p>
                </div>
                <div
                  className="flex items-start gap-3 p-3 rounded-2xl"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <span
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    3
                  </span>
                  <p>
                    Confirme em <strong style={{ color: 'var(--text)' }}>Adicionar</strong> para usar em tela cheia 100% offline na academia.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="tap-btn mt-5 w-full rounded-2xl py-3.5 text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
