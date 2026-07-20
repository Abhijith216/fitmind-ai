'use client';
import { Component, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('FitMind ErrorBoundary:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', height: '100vh', background: '#131313',
                    color: '#e5e2e1', fontFamily: "'Space Grotesk', sans-serif", padding: '40px',
                }}>
                    <div style={{
                        width: 64, height: 64, border: '2px solid #ff5540',
                        borderRadius: '50%', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: '1.5rem', marginBottom: '24px',
                    }}>⚠</div>
                    <div style={{
                        fontWeight: 800, fontSize: '1.2rem', letterSpacing: '0.1em',
                        textTransform: 'uppercase', color: '#ff5540', marginBottom: '12px',
                    }}>SYSTEM FAULT DETECTED</div>
                    <div style={{
                        fontSize: '0.75rem', color: '#909378', maxWidth: '400px',
                        textAlign: 'center', lineHeight: 1.6, marginBottom: '24px',
                    }}>
                        {this.state.error?.message || 'An unexpected error occurred.'}
                    </div>
                    <button
                        onClick={() => {
                            this.setState({ hasError: false, error: null });
                            window.location.reload();
                        }}
                        style={{
                            background: '#dfff00', color: '#191e00', border: 'none',
                            padding: '14px 32px', fontFamily: "'Space Grotesk', sans-serif",
                            fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.12em',
                            textTransform: 'uppercase', cursor: 'pointer',
                        }}
                    >
                        REBOOT SYSTEM
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
