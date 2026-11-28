import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

export interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  name?: string;
}

export interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`ErrorBoundary caught an error in widget [${this.props.name || 'Unknown'}]:`, error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="p-6 bg-slate-900 border border-red-950 rounded-xl flex flex-col items-center justify-center space-y-4 text-center my-4 shadow-lg">
          <AlertOctagon className="h-10 w-10 text-red-500 animate-pulse" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-slate-100">
              Widget {this.props.name ? `"${this.props.name}"` : ''} Error
            </h4>
            <p className="text-xs text-slate-400 font-mono max-w-md overflow-hidden text-ellipsis">
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
          </div>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 rounded transition cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            Retry Widget
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
