import React from "react";
import Icon from "./AppIcon";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    error.__ErrorBoundary = true;
    window.__COMPONENT_ERROR__?.(error, errorInfo);
  }

  render() {
    if (this.state?.hasError) {
      // Plain links: after a crash a full page load is the reliable way back.
      return (
        <div className="min-h-screen flex items-center justify-center bg-ground text-ink p-4">
          <div role="alert" className="w-full max-w-md rounded-card bg-surface border border-line shadow-card px-6 py-10 text-center">
            <span className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-sand text-ink-2">
              <Icon name="TriangleAlert" size={26} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl">Something went wrong</h1>
            <p className="mt-2 text-ink-2">This page hit an error. Reloading usually fixes it.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="h-11 px-5 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
              >
                <Icon name="RotateCcw" size={16} aria-hidden="true" />
                Reload
              </button>
              <a href="/" className="h-11 px-5 rounded-full border border-line text-sm font-medium hover:border-line-2">
                Go to home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props?.children;
  }
}

export default ErrorBoundary;
