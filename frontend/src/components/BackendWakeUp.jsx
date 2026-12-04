import React, { useState, useEffect, useRef } from 'react';
import Icon from './AppIcon';
import { Link } from 'react-router-dom';
import { API_BASE, healthState } from '../utils/api';
import { APP_NAME } from '../constants/brand';

// Each data route mounts its own BackendWakeUp. Once the backend has answered
// in this page session, later mounts render immediately instead of replaying
// the overlay on every navigation.
let backendConfirmedReady = false;

const BackendWakeUp = ({ children }) => {
  const [isReady, setIsReady] = useState(backendConfirmedReady);
  const [isFading, setIsFading] = useState(false);
  const [hasError, setHasError] = useState(false);
  // The server answered but its database is unreachable: say so at once
  // instead of a long "waking up" wait. Checking continues in the background.
  const [databaseOffline, setDatabaseOffline] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const retryRef = useRef(0);
  const maxRetries = 15; // ~75 seconds total (5s intervals)
  const minDisplayTime = 600; // avoid a one-frame flash when the server is already up
  const startTime = useRef(Date.now());

  // Ping the backend health endpoint
  useEffect(() => {
    if (backendConfirmedReady) return undefined;

    let cancelled = false;
    let timeout;

    const pingBackend = async () => {
      let dbOffline = false;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const response = await fetch(`${API_BASE}/health`, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const body = await response.json().catch(() => null);
        const state = healthState(response.status, body);
        dbOffline = state === 'databaseOffline';
        if (!cancelled) setDatabaseOffline(dbOffline);

        if (!cancelled && state === 'ready') {
          backendConfirmedReady = true;
          const elapsed = Date.now() - startTime.current;
          const remaining = Math.max(0, minDisplayTime - elapsed);

          setTimeout(() => {
            if (!cancelled) {
              setIsFading(true);
              setTimeout(() => {
                if (!cancelled) setIsReady(true);
              }, 250);
            }
          }, remaining);
          return;
        }
      } catch (err) {
        // Network error or timeout — retry
      }

      if (!cancelled && dbOffline) {
        // The server is up; only the database is missing. Keep checking at
        // a gentle pace for as long as the page stays open.
        timeout = setTimeout(pingBackend, 15000);
        return;
      }

      if (!cancelled) {
        retryRef.current += 1;
        setRetryCount(retryRef.current);

        if (retryRef.current >= maxRetries) {
          setHasError(true);
        } else {
          timeout = setTimeout(pingBackend, 5000);
        }
      }
    };

    pingBackend();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  if (isReady) {
    return children;
  }

  return (
    <>
      {/* Render children hidden underneath so React hydrates routes */}
      <div style={{ display: 'none' }}>{children}</div>

      <div
        className={`fixed inset-0 z-[9999] flex items-center justify-center bg-ground bg-page-top bg-no-repeat [background-size:100%_60%] transition-opacity duration-200 motion-reduce:transition-none ${isFading ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="flex flex-col items-center text-center px-6 max-w-sm" role="status" aria-live="polite">
          <span className="inline-flex items-center gap-2 text-ink">
            <Icon name="Leaf" size={30} strokeWidth={2.2} className="text-brand" aria-hidden="true" />
            <span className="text-[26px] font-semibold tracking-[-0.02em]">{APP_NAME}</span>
          </span>

          {databaseOffline ? (
            <>
              <h2 className="mt-8 text-xl">The dish database is offline</h2>
              <p className="mt-2 text-ink-2">
                The server is up, but it can&apos;t reach the dish database right now, so dishes can&apos;t be shown.
                This page keeps checking and opens on its own when the database is back.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="h-11 px-6 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
                >
                  Try again
                </button>
                <Link to="/" className="h-11 px-6 rounded-full border border-line bg-surface text-ink text-sm font-medium hover:border-line-2">
                  Go to the home page
                </Link>
              </div>
            </>
          ) : hasError ? (
            <>
              <h2 className="mt-8 text-xl">The server didn&apos;t answer</h2>
              <p className="mt-2 text-ink-2">
                The free server can take a minute to wake up after a quiet spell. Try again in a moment.
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-6 h-11 px-6 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <Icon
                name="LoaderCircle"
                size={28}
                className="mt-8 text-accent animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <p className="mt-4 text-ink-2">Connecting to the server…</p>
              {retryCount >= 3 && (
                <p className="mt-2 text-sm text-ink-3">
                  The free server can take up to a minute to wake up.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default BackendWakeUp;
