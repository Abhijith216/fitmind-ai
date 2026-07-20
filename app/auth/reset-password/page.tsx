'use client';
import { useState, useEffect } from 'react';
import { createClient } from '../../../utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');
    const [ready, setReady] = useState(false);
    const [checking, setChecking] = useState(true);

    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        // Supabase puts tokens in the URL hash: #access_token=...&type=recovery
        const hash = window.location.hash;
        if (hash && hash.includes('type=recovery')) {
            // Parse tokens from hash
            const params = new URLSearchParams(hash.substring(1));
            const accessToken = params.get('access_token');
            const refreshToken = params.get('refresh_token');
            if (accessToken && refreshToken) {
                supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
                    .then(({ error: err }: { error: any }) => {
                        if (err) { setError('Invalid or expired reset link. Please request a new one.'); }
                        else { setReady(true); }
                        setChecking(false);
                    });
                return;
            }
        }

        // Fallback: listen for PASSWORD_RECOVERY event (fires when Supabase JS auto-processes the hash)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any) => {
            if (event === 'PASSWORD_RECOVERY') {
                setReady(true);
                setChecking(false);
            }
        });

        // Also check if user already has a valid session (came through callback route)
        supabase.auth.getSession().then(({ data: { session } }: { data: { session: any } }) => {
            if (session) {
                setReady(true);
                setChecking(false);
            } else {
                // Give Supabase JS 2 seconds to detect the hash token before giving up
                setTimeout(() => setChecking(false), 2000);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirm) { setError('Passwords do not match.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        setLoading(true); setError('');
        const { error: err } = await supabase.auth.updateUser({ password });
        setLoading(false);
        if (err) { setError(err.message); return; }
        setMsg('Password updated! Redirecting to login...');
        setTimeout(() => router.push('/login'), 2000);
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Syne+Mono&display=swap');
        .rp-root{position:fixed;inset:0;background:#06060a;display:flex;align-items:center;justify-content:center;font-family:'Syne Mono',monospace;color:#f0f0f0;}
        .rp-card{width:min(440px,92vw);border:0.5px solid rgba(240,240,240,0.08);padding:2.8rem;position:relative;animation:rp-in 0.8s cubic-bezier(0.16,1,0.3,1) both;}
        @keyframes rp-in{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:none;}}
        .rp-corner{position:absolute;width:14px;height:14px;}
        .rp-corner.tl{top:1rem;left:1rem;border-top:1px solid #c6f135;border-left:1px solid #c6f135;}
        .rp-corner.tr{top:1rem;right:1rem;border-top:1px solid #c6f135;border-right:1px solid #c6f135;}
        .rp-corner.bl{bottom:1rem;left:1rem;border-bottom:1px solid #c6f135;border-left:1px solid #c6f135;}
        .rp-corner.br{bottom:1rem;right:1rem;border-bottom:1px solid #c6f135;border-right:1px solid #c6f135;}
        .rp-brand{font-family:'Syne',sans-serif;font-weight:800;font-size:1rem;letter-spacing:0.2em;margin-bottom:2rem;}
        .rp-brand span{color:#c6f135;}
        .rp-title{font-family:'Syne',sans-serif;font-weight:700;font-size:1.5rem;letter-spacing:0.02em;margin-bottom:0.3rem;}
        .rp-sub{font-size:0.68rem;color:rgba(240,240,240,0.35);letter-spacing:0.05em;margin-bottom:2rem;}
        .rp-field{margin-bottom:1.2rem;}
        .rp-label{display:block;font-size:0.62rem;letter-spacing:0.15em;color:rgba(240,240,240,0.35);margin-bottom:0.5rem;transition:color 0.2s;}
        .rp-field:focus-within .rp-label{color:#c6f135;}
        .rp-wrap{position:relative;display:flex;align-items:center;}
        .rp-input{width:100%;background:#0e0e16;border:0.5px solid rgba(240,240,240,0.08);color:#f0f0f0;font-family:'Syne Mono',monospace;font-size:0.82rem;padding:0.75rem 1rem;outline:none;transition:border-color 0.3s,box-shadow 0.3s;border-radius:2px;}
        .rp-input:focus{border-color:#c6f135;box-shadow:0 0 0 3px rgba(198,241,53,0.08);}
        .rp-input::placeholder{color:rgba(240,240,240,0.15);}
        .rp-bar{position:absolute;bottom:0;left:0;height:2px;width:0%;background:#c6f135;transition:width 0.4s cubic-bezier(0.16,1,0.3,1);}
        .rp-field:focus-within .rp-bar{width:100%;}
        .rp-eye{position:absolute;right:0.75rem;background:none;border:none;cursor:pointer;color:rgba(240,240,240,0.35);font-size:0.75rem;padding:4px;transition:color 0.2s;}
        .rp-eye:hover{color:#c6f135;}
        .rp-btn{width:100%;padding:0.9rem;background:#c6f135;color:#06060a;font-family:'Syne',sans-serif;font-weight:700;font-size:0.9rem;letter-spacing:0.15em;border:none;cursor:pointer;border-radius:2px;transition:transform 0.15s,box-shadow 0.3s;margin-top:0.5rem;position:relative;overflow:hidden;}
        .rp-btn:hover{transform:scale(1.015);box-shadow:0 0 30px rgba(198,241,53,0.25);}
        .rp-btn:disabled{background:#1c1b1b;color:#454932;cursor:not-allowed;transform:none;box-shadow:none;}
        .rp-shine{position:absolute;top:0;left:-100%;width:60%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent);transform:skewX(-20deg);animation:rp-shine 3s 2s ease-in-out infinite;}
        @keyframes rp-shine{0%,100%{left:-100%;}40%,60%{left:140%;}}
        .rp-dots{display:flex;align-items:center;justify-content:center;gap:6px;}
        .rp-dots span{width:5px;height:5px;border-radius:50%;background:#06060a;animation:rp-dot 0.8s ease-in-out infinite;}
        .rp-dots span:nth-child(2){animation-delay:0.15s;}
        .rp-dots span:nth-child(3){animation-delay:0.3s;}
        @keyframes rp-dot{0%,100%{transform:scale(0.6);opacity:0.4;}50%{transform:scale(1);opacity:1;}}
        .rp-error{font-size:0.72rem;color:#ff5555;letter-spacing:0.05em;margin-top:0.8rem;font-family:'Syne',sans-serif;font-weight:700;}
        .rp-success{font-size:0.72rem;color:#c6f135;letter-spacing:0.05em;margin-top:0.8rem;font-family:'Syne',sans-serif;font-weight:700;}
        .rp-checking{text-align:center;padding:1.5rem 0;}
        .rp-spinner{width:36px;height:36px;border:2px solid rgba(198,241,53,0.15);border-top-color:#c6f135;border-radius:50%;animation:rp-spin 0.8s linear infinite;margin:0 auto 1rem;}
        @keyframes rp-spin{to{transform:rotate(360deg);}}
        .rp-invalid{text-align:center;padding:1.5rem 0;}
        .rp-back{font-size:0.65rem;color:rgba(240,240,240,0.35);letter-spacing:0.05em;cursor:pointer;transition:color 0.2s;text-decoration:none;}
        .rp-back:hover{color:#c6f135;}
      `}</style>

            <div className="rp-root">
                <div className="rp-card">
                    <div className="rp-corner tl" /><div className="rp-corner tr" />
                    <div className="rp-corner bl" /><div className="rp-corner br" />

                    <div className="rp-brand">FIT<span>MIND</span></div>

                    {checking ? (
                        <div className="rp-checking">
                            <div className="rp-spinner" />
                            <div style={{ fontSize: '0.68rem', color: 'rgba(240,240,240,0.35)', letterSpacing: '0.1em' }}>
                                VERIFYING RESET TOKEN...
                            </div>
                        </div>
                    ) : !ready ? (
                        <div className="rp-invalid">
                            <div style={{ fontSize: '1.5rem', marginBottom: '0.8rem' }}>⚠</div>
                            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#ff5555', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                                {error || 'LINK EXPIRED OR INVALID'}
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'rgba(240,240,240,0.35)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
                                Reset links expire after 1 hour.<br />Please request a new one.
                            </div>
                            <a href="/login" className="rp-back">← back to login</a>
                        </div>
                    ) : (
                        <>
                            <div className="rp-title">New Password</div>
                            <div className="rp-sub">choose a strong password for your account →</div>

                            <form onSubmit={handleReset}>
                                <div className="rp-field">
                                    <label className="rp-label">NEW PASSWORD</label>
                                    <div className="rp-wrap">
                                        <input className="rp-input" type={showPw ? 'text' : 'password'} placeholder="••••••••••••"
                                            value={password} onChange={e => setPassword(e.target.value)} required
                                            style={{ paddingRight: '2.5rem' }} autoFocus />
                                        <button type="button" className="rp-eye" onClick={() => setShowPw(v => !v)}>
                                            {showPw ? '🙈' : '👁'}
                                        </button>
                                        <div className="rp-bar" />
                                    </div>
                                </div>

                                <div className="rp-field">
                                    <label className="rp-label">CONFIRM PASSWORD</label>
                                    <div className="rp-wrap">
                                        <input className="rp-input" type={showPw ? 'text' : 'password'} placeholder="••••••••••••"
                                            value={confirm} onChange={e => setConfirm(e.target.value)} required />
                                        <div className="rp-bar" />
                                    </div>
                                </div>

                                <button type="submit" className="rp-btn" disabled={loading}>
                                    {loading
                                        ? <div className="rp-dots"><span /><span /><span /></div>
                                        : <><span>UPDATE PASSWORD</span><div className="rp-shine" /></>}
                                </button>
                            </form>

                            {error && <div className="rp-error">⚠ {error.toUpperCase()}</div>}
                            {msg && <div className="rp-success">✓ {msg.toUpperCase()}</div>}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
