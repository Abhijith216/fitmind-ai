'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { createClient } from '../../utils/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';

/* ── Particle canvas hook ── */
function useParticleCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let W = 0, H = 0;
    const mouse = { x: -999, y: -999 };

    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    class Particle {
      x = Math.random() * W; y = Math.random() * H;
      vx = (Math.random() - 0.5) * 0.3; vy = (Math.random() - 0.5) * 0.3;
      r = Math.random() * 1.5 + 0.3;
      alpha = Math.random() * 0.4 + 0.1;
      color = Math.random() > 0.85 ? '#c6f135' : '#f0f0f0';

      update() {
        const dx = mouse.x - this.x, dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120 * 0.015;
          this.vx -= dx / dist * force; this.vy -= dy / dist * force;
        }
        this.vx *= 0.99; this.vy *= 0.99;
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) {
          this.x = Math.random() * W; this.y = Math.random() * H;
        }
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
      }
    }

    const particles: Particle[] = Array.from({ length: 120 }, () => new Particle());

    let raf: number;
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 90) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = 'rgba(240,240,240,0.04)';
            ctx.globalAlpha = (1 - d / 90) * 0.4;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      particles.forEach(p => { p.update(); p.draw(); });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [canvasRef]);
}

function LoginPageInner() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [success, setSuccess] = useState(false);
  const [coords, setCoords] = useState('0.0000°N 0.0000°E — SECURE');
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);
  const [guestLoading, setGuestLoading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  useParticleCanvas(canvasRef);

  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Show error if redirected back from OAuth with failure
  useEffect(() => {
    if (searchParams.get('error') === 'oauth_failed') {
      setErrorMsg('OAuth sign-in failed. Please try again.');
    }
  }, [searchParams]);

  const handleOAuth = async (provider: 'google' | 'github') => {
    setOauthLoading(provider);
    setErrorMsg('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setOauthLoading(null);
    }
    // On success, browser redirects automatically — no need to reset state
  };

  const handleGuestLogin = async () => {
    setGuestLoading(true);
    setErrorMsg('');
    try {
      // Set a guest mode cookie (no Supabase auth needed)
      document.cookie = 'guest_mode=true; path=/; max-age=86400; SameSite=Lax';
      setSuccess(true);
      setTimeout(() => { router.push('/'); router.refresh(); }, 1800);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Guest login failed');
    } finally {
      setGuestLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setLoading(true); setErrorMsg('');
    const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    setLoading(false);
    if (error) { setErrorMsg(error.message); return; }
    setForgotSent(true);
  };

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const lat = ((e.clientY / window.innerHeight) * 180 - 90).toFixed(4);
      const lon = ((e.clientX / window.innerWidth) * 360 - 180).toFixed(4);
      setCoords(`${Math.abs(Number(lat))}°${Number(lat) >= 0 ? 'N' : 'S'} ${Math.abs(Number(lon))}°${Number(lon) >= 0 ? 'E' : 'W'} — SECURE`);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setErrorMsg('Check your email for the confirmation link.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccess(true);
        setTimeout(() => { router.push('/'); router.refresh(); }, 1800);
      }
    } catch (err: unknown) {
      if (err instanceof TypeError && err.message === 'Failed to fetch') {
        setErrorMsg('Network error — check your connection and Supabase configuration.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Authentication error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=Syne+Mono&display=swap');

        .lp-root {
          position:fixed;inset:0;background:#06060a;color:#f0f0f0;
          font-family:'Syne Mono',monospace;
          display:flex;align-items:center;justify-content:center;overflow:hidden;
        }
        .lp-canvas {position:fixed;inset:0;z-index:0;opacity:0.55;width:100%;height:100%;}
        .lp-noise {
          position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0.03;
          background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
        }
        .lp-page {
          position:relative;z-index:2;
          display:grid;grid-template-columns:1fr 1fr;
          width:min(960px,95vw);min-height:min(580px,90vh);
          border:0.5px solid rgba(240,240,240,0.08);overflow:hidden;
          animation:lp-pageIn 1s cubic-bezier(0.16,1,0.3,1) both;
        }
        @keyframes lp-pageIn{from{opacity:0;transform:translateY(32px) scale(0.97);}to{opacity:1;transform:none;}}

        /* LEFT */
        .lp-left {
          background:#0e0e16;border-right:0.5px solid rgba(240,240,240,0.08);
          display:flex;flex-direction:column;justify-content:space-between;
          padding:2.5rem;position:relative;overflow:hidden;
        }
        .lp-left::before {
          content:'';position:absolute;width:400px;height:400px;border-radius:50%;
          background:radial-gradient(circle,rgba(198,241,53,0.12) 0%,transparent 70%);
          top:-100px;left:-100px;animation:lp-orb1 8s ease-in-out infinite alternate;
        }
        .lp-left::after {
          content:'';position:absolute;width:300px;height:300px;border-radius:50%;
          background:radial-gradient(circle,rgba(255,77,109,0.1) 0%,transparent 70%);
          bottom:-80px;right:-80px;animation:lp-orb2 10s ease-in-out infinite alternate;
        }
        @keyframes lp-orb1{to{transform:translate(40px,30px);}}
        @keyframes lp-orb2{to{transform:translate(-30px,-40px);}}

        .lp-brand {font-family:'Syne',sans-serif;font-weight:800;font-size:1.1rem;letter-spacing:0.2em;position:relative;z-index:2;}
        .lp-brand span{color:#c6f135;}

        .lp-left-center{position:relative;z-index:2;}
        .lp-big {
          font-family:'Syne',sans-serif;font-weight:800;
          font-size:clamp(3.5rem,6vw,5.5rem);line-height:0.9;
          letter-spacing:-0.02em;margin-bottom:1.5rem;
        }
        .lp-big .l2{-webkit-text-stroke:1px rgba(240,240,240,0.3);color:transparent;}
        .lp-big .l3{color:#c6f135;}
        .lp-sub{font-size:0.7rem;line-height:1.8;color:rgba(240,240,240,0.35);max-width:24ch;}

        .lp-status{display:flex;align-items:center;gap:10px;font-size:0.65rem;letter-spacing:0.1em;color:rgba(240,240,240,0.35);position:relative;z-index:2;}
        .lp-dot{width:6px;height:6px;border-radius:50%;background:#c6f135;animation:lp-blink 2s ease-in-out infinite;}
        @keyframes lp-blink{0%,100%{opacity:1;}50%{opacity:0.2;}}

        /* RIGHT */
        .lp-right {
          background:#06060a;display:flex;flex-direction:column;
          justify-content:center;padding:3rem 2.5rem;position:relative;
        }
        .lp-corner{position:absolute;width:16px;height:16px;}
        .lp-corner.tl{top:1rem;left:1rem;border-top:1px solid #c6f135;border-left:1px solid #c6f135;}
        .lp-corner.tr{top:1rem;right:1rem;border-top:1px solid #c6f135;border-right:1px solid #c6f135;}
        .lp-corner.bl{bottom:1rem;left:1rem;border-bottom:1px solid #c6f135;border-left:1px solid #c6f135;}
        .lp-corner.br{bottom:1rem;right:1rem;border-bottom:1px solid #c6f135;border-right:1px solid #c6f135;}

        /* success */
        .lp-success {
          position:absolute;inset:0;background:#06060a;
          display:flex;flex-direction:column;align-items:center;justify-content:center;
          gap:1rem;z-index:10;opacity:0;pointer-events:none;transition:opacity 0.5s;
        }
        .lp-success.show{opacity:1;pointer-events:all;}
        .lp-success-icon{
          width:56px;height:56px;border:2px solid #c6f135;border-radius:50%;
          display:flex;align-items:center;justify-content:center;font-size:1.5rem;
          animation:lp-popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both;
        }
        @keyframes lp-popIn{from{transform:scale(0);}to{transform:scale(1);}}
        .lp-success-text{font-family:'Syne',sans-serif;font-weight:700;font-size:1.2rem;letter-spacing:0.1em;color:#c6f135;}
        .lp-success-sub{font-size:0.68rem;color:rgba(240,240,240,0.35);}

        /* form head */
        .lp-form-head{margin-bottom:2rem;animation:lp-slideIn 0.7s 0.3s cubic-bezier(0.16,1,0.3,1) both;}
        @keyframes lp-slideIn{from{opacity:0;transform:translateX(20px);}to{opacity:1;transform:none;}}
        .lp-form-title{font-family:'Syne',sans-serif;font-weight:700;font-size:1.6rem;letter-spacing:0.02em;margin-bottom:0.4rem;}
        .lp-form-sub{font-size:0.68rem;color:rgba(240,240,240,0.35);letter-spacing:0.05em;}

        /* fields */
        .lp-field{margin-bottom:1.2rem;animation:lp-slideIn 0.7s cubic-bezier(0.16,1,0.3,1) both;}
        .lp-field:nth-child(1){animation-delay:0.4s;}
        .lp-field:nth-child(2){animation-delay:0.5s;}
        .lp-label{display:block;font-size:0.62rem;letter-spacing:0.15em;color:rgba(240,240,240,0.35);margin-bottom:0.5rem;transition:color 0.2s;}
        .lp-field:focus-within .lp-label{color:#c6f135;}
        .lp-input-wrap{position:relative;display:flex;align-items:center;}
        .lp-input {
          width:100%;background:#0e0e16;border:0.5px solid rgba(240,240,240,0.08);
          color:#f0f0f0;font-family:'Syne Mono',monospace;font-size:0.82rem;
          padding:0.75rem 1rem;outline:none;
          transition:border-color 0.3s,box-shadow 0.3s,background 0.3s;border-radius:2px;
        }
        .lp-input:focus{border-color:#c6f135;box-shadow:0 0 0 3px rgba(198,241,53,0.08);background:#12121c;}
        .lp-input::placeholder{color:rgba(240,240,240,0.15);}
        .lp-bar{position:absolute;bottom:0;left:0;height:2px;width:0%;background:#c6f135;transition:width 0.4s cubic-bezier(0.16,1,0.3,1);border-radius:0 0 2px 2px;}
        .lp-field:focus-within .lp-bar{width:100%;}
        .lp-eye{position:absolute;right:0.75rem;background:none;border:none;cursor:pointer;color:rgba(240,240,240,0.35);font-size:0.75rem;padding:4px;transition:color 0.2s;}
        .lp-eye:hover{color:#c6f135;}

        /* meta row */
        .lp-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;animation:lp-slideIn 0.7s 0.65s cubic-bezier(0.16,1,0.3,1) both;}
        .lp-check-wrap{display:flex;align-items:center;gap:8px;cursor:pointer;}
        .lp-check-box{width:14px;height:14px;border:0.5px solid rgba(240,240,240,0.08);border-radius:2px;display:flex;align-items:center;justify-content:center;transition:all 0.2s;flex-shrink:0;}
        .lp-check-box.on{background:#c6f135;border-color:#c6f135;}
        .lp-check-box.on::after{content:'✓';font-size:9px;color:#0a0a0a;font-weight:bold;}
        .lp-check-label{font-size:0.65rem;color:rgba(240,240,240,0.35);letter-spacing:0.05em;}
        .lp-forgot{font-size:0.65rem;color:rgba(240,240,240,0.35);letter-spacing:0.05em;text-decoration:none;transition:color 0.2s;cursor:pointer;}
        .lp-forgot:hover{color:#c6f135;}

        /* submit */
        .lp-btn {
          width:100%;padding:0.9rem;background:#c6f135;color:#06060a;
          font-family:'Syne',sans-serif;font-weight:700;font-size:0.9rem;
          letter-spacing:0.15em;border:none;cursor:pointer;position:relative;overflow:hidden;
          border-radius:2px;transition:transform 0.15s,box-shadow 0.3s;
          animation:lp-slideIn 0.7s 0.75s cubic-bezier(0.16,1,0.3,1) both;
        }
        .lp-btn:hover{transform:scale(1.015);box-shadow:0 0 30px rgba(198,241,53,0.25);}
        .lp-btn:active{transform:scale(0.98);}
        .lp-btn:disabled{background:#1c1b1b;color:#454932;cursor:not-allowed;transform:none;box-shadow:none;}
        .lp-shine{position:absolute;top:0;left:-100%;width:60%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent);transform:skewX(-20deg);animation:lp-shine 3s 2s ease-in-out infinite;}
        @keyframes lp-shine{0%,100%{left:-100%;}40%,60%{left:140%;}}

        /* loading dots */
        .lp-dots{display:flex;align-items:center;justify-content:center;gap:6px;}
        .lp-dots span{width:5px;height:5px;border-radius:50%;background:#06060a;animation:lp-dots 0.8s ease-in-out infinite;}
        .lp-dots span:nth-child(2){animation-delay:0.15s;}
        .lp-dots span:nth-child(3){animation-delay:0.3s;}
        @keyframes lp-dots{0%,100%{transform:scale(0.6);opacity:0.4;}50%{transform:scale(1);opacity:1;}}

        /* divider */
        .lp-divider{display:flex;align-items:center;gap:1rem;margin:1.2rem 0;animation:lp-slideIn 0.7s 0.8s cubic-bezier(0.16,1,0.3,1) both;}
        .lp-divider::before,.lp-divider::after{content:'';flex:1;height:0.5px;background:rgba(240,240,240,0.08);}
        .lp-divider span{font-size:0.6rem;color:rgba(240,240,240,0.35);letter-spacing:0.1em;}

        /* social */
        .lp-socials{display:grid;grid-template-columns:1fr 1fr;gap:0.6rem;animation:lp-slideIn 0.7s 0.85s cubic-bezier(0.16,1,0.3,1) both;}
        .lp-social-btn{
          padding:0.6rem;background:#0e0e16;border:0.5px solid rgba(240,240,240,0.08);
          color:rgba(240,240,240,0.35);font-family:'Syne Mono',monospace;font-size:0.65rem;
          letter-spacing:0.08em;cursor:pointer;border-radius:2px;
          display:flex;align-items:center;justify-content:center;gap:8px;
          transition:all 0.25s;
        }
        .lp-social-btn:hover{border-color:rgba(240,240,240,0.2);color:#f0f0f0;background:#12121c;}

        /* signup link */
        .lp-switch{text-align:center;margin-top:1.2rem;font-size:0.65rem;color:rgba(240,240,240,0.35);animation:lp-slideIn 0.7s 0.9s cubic-bezier(0.16,1,0.3,1) both;}
        .lp-switch a{color:#c6f135;text-decoration:none;cursor:pointer;}

        /* guest btn */
        .lp-guest-btn {
          width:100%;padding:0.75rem;background:transparent;
          border:0.5px solid rgba(198,241,53,0.25);color:#c6f135;
          font-family:'Syne',sans-serif;font-weight:700;font-size:0.78rem;
          letter-spacing:0.12em;cursor:pointer;border-radius:2px;
          display:flex;align-items:center;justify-content:center;gap:10px;
          transition:all 0.3s;margin-top:0.8rem;
          animation:lp-slideIn 0.7s 0.95s cubic-bezier(0.16,1,0.3,1) both;
        }
        .lp-guest-btn:hover{background:rgba(198,241,53,0.08);border-color:rgba(198,241,53,0.5);}
        .lp-guest-btn:active{transform:scale(0.98);}
        .lp-guest-btn:disabled{opacity:0.4;cursor:not-allowed;transform:none;}

        /* error */
        .lp-error{font-size:0.72rem;color:#ff5555;letter-spacing:0.05em;margin-bottom:0.8rem;font-family:'Syne',sans-serif;font-weight:700;}

        /* coords */
        .lp-coords{position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);font-size:0.58rem;letter-spacing:0.15em;color:rgba(240,240,240,0.15);z-index:10;font-family:'Syne Mono',monospace;animation:lp-fadeIn 1.5s 1s both;}
        @keyframes lp-fadeIn{from{opacity:0;}to{opacity:1;}}

        @media(max-width:640px){
          .lp-page{grid-template-columns:1fr;}
          .lp-left{display:none;}
        }
      `}</style>

      <div className="lp-root">
        <canvas ref={canvasRef} className="lp-canvas" />
        <div className="lp-noise" />

        <div className="lp-page">
          {/* ── LEFT PANEL ── */}
          <div className="lp-left">
            <div className="lp-brand">FIT<span>MIND</span></div>
            <div className="lp-left-center">
              <div className="lp-big">
                <div>WEL</div>
                <div className="l2">COME</div>
                <div className="l3">BACK</div>
              </div>
              <p className="lp-sub">secure access to your elite performance workspace. authenticated. encrypted. ready.</p>
            </div>
            <div className="lp-status">
              <div className="lp-dot" />
              ALL SYSTEMS OPERATIONAL
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="lp-right">
            <div className="lp-corner tl" />
            <div className="lp-corner tr" />
            <div className="lp-corner bl" />
            <div className="lp-corner br" />

            {/* success overlay */}
            <div className={`lp-success ${success ? 'show' : ''}`}>
              <div className="lp-success-icon">✓</div>
              <div className="lp-success-text">ACCESS GRANTED</div>
              <div className="lp-success-sub">redirecting to workspace...</div>
            </div>

            <div className="lp-form-head">
              <div className="lp-form-title">
                {forgotMode ? 'Reset Password' : mode === 'login' ? 'Sign in' : 'Create account'}
              </div>
              <div className="lp-form-sub">
                {forgotMode
                  ? 'enter your email and we\'ll send a reset link →'
                  : mode === 'login' ? 'enter credentials to continue →' : 'register your operator profile →'}
              </div>
            </div>

            {/* ── FORGOT PASSWORD MODE ── */}
            {forgotMode ? (
              forgotSent ? (
                <div style={{ padding: '1.5rem 0' }}>
                  <div style={{ width: 48, height: 48, border: '2px solid #c6f135', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', marginBottom: '1rem', animation: 'lp-popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}>✓</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#c6f135', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>RESET LINK SENT</div>
                  <div style={{ fontSize: '0.68rem', color: 'rgba(240,240,240,0.35)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                    Check your inbox at <strong style={{ color: '#f0f0f0' }}>{forgotEmail}</strong>.<br />Click the link to set a new password.
                  </div>
                  <span className="lp-forgot" onClick={() => { setForgotMode(false); setForgotSent(false); setForgotEmail(''); }}>
                    ← back to sign in
                  </span>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword}>
                  <div className="lp-field">
                    <label className="lp-label">YOUR EMAIL ADDRESS</label>
                    <div className="lp-input-wrap">
                      <input className="lp-input" type="email" placeholder="you@domain.com" required
                        value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} autoFocus />
                      <div className="lp-bar" />
                    </div>
                  </div>
                  {errorMsg && <div className="lp-error" style={{ marginBottom: '0.8rem' }}>{errorMsg.toUpperCase()}</div>}
                  <button type="submit" className="lp-btn" disabled={loading}>
                    {loading
                      ? <div className="lp-dots"><span /><span /><span /></div>
                      : <><span>SEND RESET LINK</span><div className="lp-shine" /></>}
                  </button>
                  <div style={{ marginTop: '1.2rem' }}>
                    <span className="lp-forgot" onClick={() => { setForgotMode(false); setErrorMsg(''); }}>← back to sign in</span>
                  </div>
                </form>
              )
            ) : (
              <form onSubmit={handleAuth}>
                <div className="lp-field">
                  <label className="lp-label">EMAIL ADDRESS</label>
                  <div className="lp-input-wrap">
                    <input className="lp-input" type="email" placeholder="you@domain.com" required
                      value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
                    <div className="lp-bar" />
                  </div>
                </div>

                <div className="lp-field">
                  <label className="lp-label">PASSWORD</label>
                  <div className="lp-input-wrap">
                    <input className="lp-input" type={showPw ? 'text' : 'password'} placeholder="••••••••••••" required
                      value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password"
                      style={{ paddingRight: '2.5rem' }} />
                    <button type="button" className="lp-eye" onClick={() => setShowPw(v => !v)}>
                      {showPw ? '🙈' : '👁'}
                    </button>
                    <div className="lp-bar" />
                  </div>
                </div>

                {errorMsg && <div className="lp-error">{errorMsg.toUpperCase()}</div>}

                <div className="lp-meta">
                  <div className="lp-check-wrap" onClick={() => setRemember(v => !v)}>
                    <div className={`lp-check-box ${remember ? 'on' : ''}`} />
                    <span className="lp-check-label">REMEMBER ME</span>
                  </div>
                  <span className="lp-forgot" onClick={() => { setForgotMode(true); setErrorMsg(''); }}>FORGOT PASSWORD?</span>
                </div>


                <button type="submit" className="lp-btn" disabled={loading}>
                  {loading ? <div className="lp-dots"><span /><span /><span /></div>
                    : <><span>{mode === 'login' ? 'SIGN IN' : 'REGISTER'}</span><div className="lp-shine" /></>}
                </button>
              </form>
            )} {/* end forgotMode ternary */}


            {!forgotMode && (
              <>
                <div className="lp-divider"><span>OR CONTINUE WITH</span></div>

                <div className="lp-socials">
                  <button
                    type="button"
                    className="lp-social-btn"
                    onClick={() => handleOAuth('google')}
                    disabled={!!oauthLoading}
                    style={{ opacity: oauthLoading && oauthLoading !== 'google' ? 0.4 : 1 }}
                  >
                    {oauthLoading === 'google' ? (
                      <div className="lp-dots" style={{ gap: 4 }}><span /><span /><span /></div>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        GOOGLE
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="lp-social-btn"
                    onClick={() => handleOAuth('github')}
                    disabled={!!oauthLoading}
                    style={{ opacity: oauthLoading && oauthLoading !== 'github' ? 0.4 : 1 }}
                  >
                    {oauthLoading === 'github' ? (
                      <div className="lp-dots" style={{ gap: 4 }}><span /><span /><span /></div>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                        </svg>
                        GITHUB
                      </>
                    )}
                  </button>
                </div>

                <div className="lp-switch">
                  {mode === 'login'
                    ? <>no account? <a onClick={() => { setMode('signup'); setErrorMsg(''); }}>create one →</a></>
                    : <>have an account? <a onClick={() => { setMode('login'); setErrorMsg(''); }}>sign in →</a></>}
                </div>

                <button
                  type="button"
                  className="lp-guest-btn"
                  onClick={handleGuestLogin}
                  disabled={guestLoading || loading || !!oauthLoading}
                >
                  {guestLoading ? (
                    <div className="lp-dots"><span /><span /><span /></div>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      CONTINUE AS GUEST
                    </>
                  )}
                </button>
              </>
            )} {/* end !forgotMode */}

          </div> {/* end lp-right */}
        </div> {/* end lp-page */}

        <div className="lp-coords">{coords}</div>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ position: 'fixed', inset: 0, background: '#06060a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#c6f135', fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: '0.15em' }}>LOADING...</div>
      </div>
    }>
      <LoginPageInner />
    </Suspense>
  );
}
