'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getActiveNavHref, headerNavItems } from '@/data/navigation';
import { MOTION_DURATION, MOTION_EASING } from '@/lib/motion';
import { ProximityChip, createProximityHover } from '@/components/ui/proximityHover';
import { useHeaderVisibility } from './useHeaderVisibility';

const HIDDEN_OFFSET_PX = -80;

export default function Header() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const scrollVisible = useHeaderVisibility(pathname);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const navHoverHandlers = createProximityHover();

  const activeHref = getActiveNavHref(pathname);
  const visible = scrollVisible || keyboardFocused;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.headerVisible = String(visible);
    root.style.setProperty(
      '--projects-filter-top-offset',
      visible ? 'calc(6rem + env(safe-area-inset-top, 0px))' : 'env(safe-area-inset-top, 0px)',
    );

    return () => {
      root.style.removeProperty('--projects-filter-top-offset');
      delete root.dataset.headerVisible;
    };
  }, [visible]);

  const handleLogoClick = (e: React.MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
    <div aria-hidden="true" className="h-[calc(6rem+env(safe-area-inset-top,0px))] shrink-0" />
    {/* Keep the fixed box narrow so iOS Safari can show scrolling content behind its status bar. */}
    <header className="pointer-events-none fixed top-4 left-[calc(7.5vw+(env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px))/2)] z-50 flex h-[calc(5rem+env(safe-area-inset-top,0px))] w-[85vw] justify-center pt-[env(safe-area-inset-top,0px)]">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{
          opacity: visible ? 1 : 0,
          y: visible ? 0 : HIDDEN_OFFSET_PX,
        }}
        transition={{
          duration: MOTION_DURATION.base,
          ease: [...MOTION_EASING.smoothOut],
        }}
        onFocusCapture={(e) => {
          if (e.target.matches(':focus-visible')) setKeyboardFocused(true);
        }}
        onBlurCapture={() => setKeyboardFocused(false)}
        className={`nav-glass flex h-14 w-[calc(100vw-env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px)-1.5rem)] shrink-0 items-center justify-between gap-0 rounded-full p-1 min-[360px]:w-[calc(100vw-env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px)-2rem)] min-[360px]:gap-1 min-[360px]:p-1.5 sm:w-[calc(100vw-env(safe-area-inset-left,0px)-env(safe-area-inset-right,0px)-3rem)] sm:max-w-[40rem] select-none [-webkit-tap-highlight-color:transparent] ${
          visible ? 'pointer-events-auto' : ''
        }`}
      >
        <Link
          href="/"
          onClick={handleLogoClick}
          aria-label="Lyam Tang, home"
          className="inline-flex h-11 items-center rounded-full px-2.5 text-sm font-bold whitespace-nowrap min-[360px]:px-3 text-foreground transition-[color,transform] duration-150 [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground active:scale-[0.97] sm:px-3.5 sm:text-base"
        >
          <span aria-hidden="true">Lyam Tang</span>
        </Link>

        <nav
          aria-label="Primary"
          {...navHoverHandlers}
          className="relative flex items-center gap-0.5 min-[360px]:gap-1"
        >
          <ProximityChip />
          {headerNavItems.map((link) => {
            const isActive = activeHref === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                data-proximity=""
                className={`relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-medium whitespace-nowrap min-[360px]:px-3 transition-[color,transform] duration-150 motion-reduce:transition-none [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground active:scale-[0.96] sm:px-4 ${
                  isActive
                    ? 'text-foreground'
                    : 'text-[color-mix(in_oklab,color-mix(in_oklab,var(--foreground)_60%,transparent),var(--foreground)_calc(var(--p,0)*100%))]'
                }`}
              >
                <Icon className="relative h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative max-sm:sr-only">{link.name}</span>
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="nav-active-line"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', duration: 0.35, bounce: 0 }}
                    className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-0.5 w-4 rounded-full bg-foreground sm:inset-x-4 sm:mx-0 sm:w-auto"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </motion.div>
    </header>
    </>
  );
}
