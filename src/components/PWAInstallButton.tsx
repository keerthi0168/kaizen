import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'inline' | 'card';
}

export function PWAInstallButton({ variant = 'inline' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return variant === 'card' ? (
      <div className="rounded-xl border border-hairline bg-canvas/60 px-4 py-3 text-xs text-zinc-400">
        KAIZEN is installed and running in standalone mode.
      </div>
    ) : null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[48px] px-4 py-2.5 rounded-xl border border-accent/50 bg-accent/15 hover:bg-accent/25 text-accent font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
      >
        <Download className="w-4 h-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[48px] px-4 py-2.5 rounded-xl border border-accent/50 bg-accent/15 hover:bg-accent/25 text-accent font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Install KAIZEN on iOS"
          >
            <div className="w-full max-w-sm rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface p-5 space-y-4 pb-safe">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-zinc-50">
                  Add KAIZEN to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised flex items-center justify-center text-zinc-400"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-accent">1.</span>
                  <span>
                    Tap the <strong className="text-zinc-100 inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 inline" /></strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-accent">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-zinc-100">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-accent">3.</span>
                  <span>Tap <strong className="text-zinc-100">Add</strong> to launch KAIZEN offline in full screen.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-accent to-accent-to text-on-accent font-semibold text-sm"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'card') {
    return (
      <div className="rounded-xl border border-hairline bg-canvas/60 px-4 py-3 text-xs text-zinc-400 leading-relaxed">
        To install KAIZEN for offline use, open this page in Chrome/Edge (tap the install icon in the address bar) or Safari on iOS (Share → Add to Home Screen).
      </div>
    );
  }

  return null;
}
