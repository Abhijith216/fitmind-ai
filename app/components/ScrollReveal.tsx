'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    let io: IntersectionObserver;
    let mo: MutationObserver;

    const observe = (el: HTMLElement) => {
      // Skip already-revealed elements
      if (el.classList.contains('reveal-visible')) return;

      io.observe(el);
    };

    const setup = () => {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            el.classList.add('reveal-visible');

            // countUp animation
            if (el.dataset.reveal === 'countUp') {
              const target = parseFloat(el.dataset.target ?? '0');
              const decimals = String(target).includes('.') ? 1 : 0;
              const duration = 1400;
              const start = performance.now();
              const tick = (now: number) => {
                const p = Math.min((now - start) / duration, 1);
                const ease = 1 - Math.pow(1 - p, 3);
                el.textContent = (target * ease).toFixed(decimals);
                if (p < 1) requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }

            io.unobserve(el);
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
      );

      // Observe all current [data-reveal] elements
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
        el.classList.remove('reveal-visible');
        const delay = el.dataset.delay ?? String(Math.min(i * 55, 600));
        el.style.transitionDelay = `${delay}ms`;
        el.style.animationDelay = `${delay}ms`;
        observe(el);
      });

      // Watch for new [data-reveal] elements added dynamically (e.g. skeleton → real content)
      mo = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            // Check the node itself
            if (node.dataset?.reveal) observe(node);
            // Check all descendants
            node.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
              if (!el.dataset.delay) {
                el.style.transitionDelay = `${Math.min(i * 55, 600)}ms`;
                el.style.animationDelay = `${Math.min(i * 55, 600)}ms`;
              }
              observe(el);
            });
          });
        });
      });

      mo.observe(document.body, { childList: true, subtree: true });
    };

    // Small timeout so Next.js has rendered the new page DOM
    const tid = setTimeout(setup, 60);

    return () => {
      clearTimeout(tid);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}


