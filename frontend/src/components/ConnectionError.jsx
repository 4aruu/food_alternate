import React from 'react';
import Icon from './AppIcon';

/**
 * ConnectionError — shown when a request to the API fails.
 * Props:
 *   message   – optional custom message
 *   onRetry   – callback to retry the fetch
 *   compact   – if true, renders an inline banner instead of a full section
 */
const ConnectionError = ({
  message = "Couldn't reach the server. It may be waking up.",
  onRetry,
  compact = false,
}) => {
  if (compact) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-sand px-4 py-3">
        <Icon name="WifiOff" size={18} className="flex-none text-ink-2" aria-hidden="true" />
        <p className="flex-1 min-w-[12rem] text-sm text-ink">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="h-10 min-h-0 gap-1.5 px-4 rounded-full border border-line bg-surface text-sm font-medium text-ink hover:border-line-2"
          >
            <Icon name="RefreshCw" size={14} aria-hidden="true" />
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div role="alert" className="py-16 px-6 text-center">
      <div className="max-w-md mx-auto">
        <span className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-sand text-ink-2">
          <Icon name="WifiOff" size={26} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl">The server didn&apos;t answer</h2>
        <p className="mt-2 text-ink-2">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 h-11 gap-2 px-6 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
          >
            <Icon name="RefreshCw" size={16} aria-hidden="true" />
            Try again
          </button>
        )}
        <p className="mt-5 text-[13px] text-ink-3">A free server can take up to a minute to wake after a quiet spell.</p>
      </div>
    </div>
  );
};

export default ConnectionError;
