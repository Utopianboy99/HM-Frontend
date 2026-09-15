// ErrorBoundary.tsx
import { Component, ReactNode, useState } from 'react';

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error;
  info?: { componentStack: string };
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: {} as Error };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // In production, you could log this to an error monitoring service
    console.error('Error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen bg-black px-4 py-10 text-white">
          <div className="mx-auto max-w-3xl">
            <div className="px-4 py-8 rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-2xl">
              <h1 className="font-display text-3xl font-semibold text-white mb-4">
                Something went wrong
              </h1>
              <p className="text-white/60 mb-6">
                We're sorry, but an unexpected error occurred. Please try again or
                return to the previous page.
              </p>
              <button
                onClick={() => this.props.children?.()}
                className="w-full rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 transition-all duration-200">
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
};

ErrorBoundary.defaultProps = {
  fallback: null,
};

export default ErrorBoundary;