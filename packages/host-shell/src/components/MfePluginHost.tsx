import React, { Suspense, lazy } from 'react';
import { RemoteMfeBoundary } from './RemoteMfeBoundary';
import { Loader2 } from 'lucide-react';

// Dynamically import from remote MFE via Module Federation 2.0
const RemoteAnalyticsPanel = lazy(() =>
  import('mfe_analytics/AnalyticsPanel').catch((err) => {
    console.warn('[MfePluginHost] Remote MFE not reachable. Falling back to local loader.', err);
    // Return empty fallback component if remote port 3002 is inactive
    return {
      default: () => (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center text-zinc-500">
          <p className="text-xs font-medium text-zinc-400">Remote Analytics MFE Standby</p>
          <p className="text-[11px] text-zinc-600 mt-1 max-w-xs">
            Start the remote server via <code className="text-indigo-400">pnpm --filter @studio/mfe-analytics dev</code> to activate runtime Module Federation 2.0.
          </p>
        </div>
      ),
    };
  })
);

export const MfePluginHost: React.FC = () => {
  return (
    <RemoteMfeBoundary fallbackTitle="Analytics Remote Unavailable">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-full text-zinc-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
            <span className="text-xs">Loading Remote MFE...</span>
          </div>
        }
      >
        <RemoteAnalyticsPanel />
      </Suspense>
    </RemoteMfeBoundary>
  );
};
