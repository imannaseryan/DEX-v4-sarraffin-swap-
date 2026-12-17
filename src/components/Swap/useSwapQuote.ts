'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchQuote } from '@/lib/swap/api';
import type { NormalizedQuote, QuoteRequest, QuoteResponse } from '@/lib/swap/types';

export interface QuoteState {
  status: 'idle' | 'quoting' | 'quoted' | 'no-route' | 'quote-error' | 'stale';
  best: NormalizedQuote | null;
  alternatives: NormalizedQuote[];
  errors: { provider: string; error: string }[];
  /** Selected quote (best by default; user can pick an alternative). */
  selected: NormalizedQuote | null;
  selectQuote: (q: NormalizedQuote) => void;
  fetchedAt: number | null;
  secondsToRefresh: number;
  refresh: () => void;
  errorMessage: string | null;
}

const REFRESH_MS = 10000;
const DEBOUNCE_MS = 400;
const STALE_MS = 30000;

/**
 * Quote lifecycle (spec §5.3): debounced fetch on input change, 10s
 * auto-refresh with countdown, stale state when refreshes stop landing.
 * A failed quote is shown as failed — there is no fallback rate anywhere.
 */
export function useSwapQuote(request: QuoteRequest | null, enabled: boolean): QuoteState {
  const [status, setStatus] = useState<QuoteState['status']>('idle');
  const [best, setBest] = useState<NormalizedQuote | null>(null);
  const [alternatives, setAlternatives] = useState<NormalizedQuote[]>([]);
  const [errors, setErrors] = useState<{ provider: string; error: string }[]>([]);
  const [selected, setSelected] = useState<NormalizedQuote | null>(null);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [secondsToRefresh, setSecondsToRefresh] = useState(0);

  const requestRef = useRef<QuoteRequest | null>(null);
  const requestKeyRef = useRef<string>('');
  const inFlightRef = useRef(0);
  const lastSuccessRef = useRef<number | null>(null);
  const nextRefreshRef = useRef<number | null>(null);

  const requestKey = request ? JSON.stringify(request) : '';

  const runFetch = useCallback(async (req: QuoteRequest) => {
    const ticket = ++inFlightRef.current;
    setStatus((s) => (s === 'quoted' || s === 'stale' ? s : 'quoting'));
    try {
      const res: QuoteResponse = await fetchQuote(req);
      if (ticket !== inFlightRef.current) return; // superseded
      const now = Date.now();
      lastSuccessRef.current = now;
      nextRefreshRef.current = now + REFRESH_MS;
      setFetchedAt(now);
      setErrors(res.errors);
      setErrorMessage(null);
      setBest(res.best);
      setAlternatives(res.alternatives);
      setSelected((prev) => {
        // Keep the user's alternative selection if it is still offered.
        if (prev && res.best && prev.quoteId !== res.best.quoteId) {
          const still = res.alternatives.find((a) => a.quoteId === prev.quoteId);
          if (still) return still;
        }
        return res.best;
      });
      setStatus(res.best ? 'quoted' : 'no-route');
    } catch (e) {
      if (ticket !== inFlightRef.current) return;
      const now = Date.now();
      nextRefreshRef.current = now + REFRESH_MS;
      setErrorMessage(e instanceof Error ? e.message : 'Quote request failed');
      // Keep a previous quote visible only until it is stale; never invent one.
      if (lastSuccessRef.current && now - lastSuccessRef.current <= STALE_MS) {
        setStatus('stale');
      } else {
        setBest(null);
        setSelected(null);
        setAlternatives([]);
        setStatus('quote-error');
      }
    }
  }, []);

  const refresh = useCallback(() => {
    if (requestRef.current) void runFetch(requestRef.current);
  }, [runFetch]);

  // Debounced fetch when the request changes.
  useEffect(() => {
    requestRef.current = request;
    if (!enabled || !request) {
      if (!request) {
        setStatus('idle');
        setBest(null);
        setSelected(null);
        setAlternatives([]);
        setErrors([]);
        lastSuccessRef.current = null;
        nextRefreshRef.current = null;
      }
      return;
    }
    if (requestKey === requestKeyRef.current && lastSuccessRef.current) return;
    requestKeyRef.current = requestKey;
    const timer = setTimeout(() => void runFetch(request), DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, enabled]);

  // 10s auto-refresh + 1s countdown/stale ticker.
  useEffect(() => {
    if (!enabled) return;
    const tick = setInterval(() => {
      const now = Date.now();
      if (nextRefreshRef.current) {
        const remain = Math.max(0, Math.ceil((nextRefreshRef.current - now) / 1000));
        setSecondsToRefresh(remain);
        if (now >= nextRefreshRef.current && requestRef.current) {
          nextRefreshRef.current = now + REFRESH_MS;
          void runFetch(requestRef.current);
        }
      }
      if (lastSuccessRef.current && now - lastSuccessRef.current > STALE_MS) {
        setStatus((s) => (s === 'quoted' ? 'stale' : s));
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [enabled, runFetch]);

  return {
    status,
    best,
    alternatives,
    errors,
    selected,
    selectQuote: setSelected,
    fetchedAt,
    secondsToRefresh,
    refresh,
    errorMessage,
  };
}
