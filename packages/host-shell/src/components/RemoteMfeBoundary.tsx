import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class RemoteMfeBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[RemoteMfeBoundary] Remote plugin runtime error caught:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-6 bg-red-950/20 border border-red-500/30 rounded-lg text-red-200 text-center m-4">
          <AlertTriangle className="w-8 h-8 text-red-400 mb-2" />
          <h3 className="text-sm font-semibold text-red-300">
            {this.props.fallbackTitle || 'Remote Plugin Error'}
          </h3>
          <p className="text-xs text-red-400/80 mt-1 max-w-xs break-words">
            {this.state.error?.message || 'Failed to render remote micro-frontend module.'}
          </p>
          <button
            onClick={this.handleReset}
            className="mt-4 flex items-center gap-1.5 px-3 py-1.5 bg-red-900/40 hover:bg-red-900/60 text-red-200 text-xs rounded-md border border-red-500/30 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Remote</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
