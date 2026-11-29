'use client';

import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface StatusBannerProps {
  activeScenarioName?: string;
  onResetLive: () => void;
  apiError: string | null;
  onTryDemoFallback: () => void;
  onRetryLive: () => void;
  isLoadingInitial: boolean;
}

/**
 * Renders discreet demo status strip, upstream feed error recovery alert,
 * or initial CPCB loading skeleton.
 */
export function StatusBanner({
  activeScenarioName,
  onResetLive,
  apiError,
  onTryDemoFallback,
  onRetryLive,
  isLoadingInitial,
}: StatusBannerProps) {
  return (
    <>
      {activeScenarioName && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between px-4 py-2 rounded-full bg-[#171918] border border-[#9be564]/40 text-xs text-[#9be564]"
        >
          <span className="font-medium truncate">
            Demo: <strong>{activeScenarioName}</strong>
          </span>
          <button
            type="button"
            onClick={onResetLive}
            className="underline hover:text-white cursor-pointer font-medium shrink-0 ml-3"
          >
            Live Mode
          </button>
        </div>
      )}

      {apiError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#eab308]/50 bg-[#171918] p-5 text-center space-y-3"
        >
          <AlertTriangle className="h-7 w-7 text-[#eab308] mx-auto" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">Air Quality Feed Unavailable</h2>
          <p className="text-xs text-[#8f9691] max-w-md mx-auto">{apiError}</p>
          <div className="flex justify-center gap-2 pt-1">
            <Button type="button" variant="primary" size="sm" onClick={onTryDemoFallback}>
              Try Demo Scenario
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onRetryLive}>
              <RotateCw className="h-3 w-3 mr-1" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </div>
      )}

      {isLoadingInitial && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[#262a27] bg-[#171918] p-8 text-center space-y-3"
        >
          <div
            className="h-8 w-8 border-2 border-[#262a27] border-t-[#9be564] rounded-full animate-spin mx-auto"
            aria-hidden="true"
          />
          <p className="text-xs text-[#8f9691]">Syncing CPCB station...</p>
        </div>
      )}
    </>
  );
}
