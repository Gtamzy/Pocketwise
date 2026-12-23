import {Component} from 'react';
import type {ErrorInfo, ReactNode} from 'react';
import {AlertTriangle, RefreshCw} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while loading Pocketwise.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Pocketwise ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-dvh flex items-center justify-center p-6"
          style={{backgroundColor: 'var(--pw-bg)', color: 'var(--pw-text)'}}
        >
          <div
            className="w-full max-w-[440px] p-7 rounded-[20px] border text-center"
            style={{
              backgroundColor: 'var(--pw-surface)',
              borderColor: 'var(--pw-border)',
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center mb-4"
              style={{backgroundColor: 'var(--pw-danger-bg)', color: 'var(--pw-danger)'}}
            >
              <AlertTriangle size={22} aria-hidden="true" />
            </div>
            <h1 className="text-[20px] font-bold tracking-[-0.02em]">
              Unable to load workspace
            </h1>
            <p
              className="mt-2 text-[14px] leading-relaxed"
              style={{color: 'var(--pw-text-secondary)'}}
            >
              Please refresh the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 pw-btn-primary h-10 px-5 inline-flex items-center gap-2 text-[14px] font-semibold cursor-pointer"
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
