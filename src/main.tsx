import React, {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  { hasError: boolean; message: string }
> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected runtime error.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            background: '#050505',
            color: '#E0E0E0',
            padding: '24px',
            fontFamily: 'Inter, system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '12px' }}>
              The page hit a runtime error.
            </h1>
            <p style={{ opacity: 0.8, lineHeight: 1.6 }}>
              Refresh the page once. If the issue persists, share this message:
            </p>
            <pre
              style={{
                marginTop: '16px',
                whiteSpace: 'pre-wrap',
                background: '#111',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '16px',
                padding: '16px',
                textAlign: 'left',
                overflowWrap: 'anywhere',
              }}
            >
              {this.state.message}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
