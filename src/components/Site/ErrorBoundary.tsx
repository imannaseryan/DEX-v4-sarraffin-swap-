"use client";

// Last-resort boundary: if a client render error ever slips through, the
// visitor gets a working reload button instead of a frozen page whose
// buttons silently do nothing.
import { Component, type ReactNode } from 'react';

interface State {
  failed: boolean;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          padding: 24,
          textAlign: 'center',
          fontFamily: "Poppins, Rubik, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Something interrupted the page.</p>
        <p style={{ margin: 0, fontSize: 14, opacity: 0.75 }}>
          Reloading usually fixes it. Your wallet and funds are unaffected.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 28px',
            borderRadius: 999,
            border: 0,
            background: '#10b981',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Reload
        </button>
      </div>
    );
  }
}
