import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          textAlign: 'center',
          background: '#0B0B0B',
          color: '#F5F5F5',
          fontFamily: 'var(--font-body)',
        }}>
          <div style={{
            background: 'rgba(212,175,55,0.1)',
            padding: 40,
            borderRadius: 24,
            border: '1px solid rgba(212,175,55,0.2)',
            maxWidth: 500,
          }}>
            <AlertTriangle size={64} color="var(--color-gold)" style={{ marginBottom: 20, opacity: 0.8 }} />
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, marginBottom: 16 }}>
              Cinematic Interruption
            </h1>
            <p style={{ color: 'var(--color-text-dim)', marginBottom: 24, lineHeight: 1.6 }}>
              Something went wrong while loading this scene. We're working on restoring the experience.
            </p>
            <button 
              onClick={() => window.location.reload()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
                color: '#0B0B0B',
                border: 'none',
                padding: '12px 28px',
                borderRadius: 30,
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'transform 0.2s ease',
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <RefreshCw size={18} /> Reload CINEXA
            </button>
            {process.env.NODE_ENV === 'development' && (
              <pre style={{
                marginTop: 32,
                padding: 16,
                background: 'rgba(0,0,0,0.3)',
                borderRadius: 12,
                fontSize: 12,
                color: '#F87171',
                textAlign: 'left',
                overflowX: 'auto',
                maxWidth: '100%',
              }}>
                {this.state.error?.toString()}
              </pre>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
