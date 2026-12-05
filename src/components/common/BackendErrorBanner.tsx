import { AlertCircle, RefreshCw, ServerOff } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useUiStore } from '@/stores/uiStore';

interface BackendErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  showDemoToggle?: boolean;
}

export function BackendErrorBanner({
  title = 'Backend Service Unavailable',
  message,
  onRetry,
  showDemoToggle = true,
}: BackendErrorBannerProps) {
  const setDemoAdapterActive = useUiStore((s) => s.setDemoAdapterActive);
  const queryClient = useQueryClient();

  const handleEnableDemo = () => {
    setDemoAdapterActive(true);
    void queryClient.invalidateQueries();
  };

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-rose-950 shadow-xs"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-lg bg-rose-100 p-2 text-rose-700">
            <ServerOff className="h-5 w-5" />
          </div>
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-900">
              <AlertCircle className="h-4 w-4" />
              {title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-rose-800">{message}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Connection
            </button>
          )}
          {showDemoToggle && (
            <button
              type="button"
              onClick={handleEnableDemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Enable Demo Adapter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
