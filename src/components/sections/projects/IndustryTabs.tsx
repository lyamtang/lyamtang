'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LayoutGrid, type LucideIcon } from 'lucide-react';
import { INDUSTRY_OPTIONS } from '@/lib/projectTaxonomy';
import type { IndustryFilter } from '@/lib/projectFilters';
import { ProximityChip, createProximityHover } from '@/components/ui/proximityHover';
import { cn } from '@/lib/utils';

const TABS: { value: IndustryFilter; label: string; icon: LucideIcon }[] = [
  { value: 'all', label: 'All', icon: LayoutGrid },
  ...INDUSTRY_OPTIONS.map(({ value, label, icon }) => ({ value, label, icon })),
];

const FADE = '2.75rem';

interface IndustryTabsProps {
  value: IndustryFilter;
  onChange: (value: IndustryFilter) => void;
}

export function IndustryTabs({ value, onChange }: IndustryTabsProps) {
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const hoverHandlers = createProximityHover();
  const [edges, setEdges] = useState({ start: false, end: false });

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const start = Math.abs(el.scrollLeft) > 1;
    const end = max - Math.abs(el.scrollLeft) > 1;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateEdges]);

  // Fade only the sides that still have hidden tabs, so a fully visible bar stays crisp.
  const mask = `linear-gradient(to right, ${edges.start ? 'transparent' : '#000'}, #000 ${FADE}, #000 calc(100% - ${FADE}), ${edges.end ? 'transparent' : '#000'})`;

  return (
    <div className="mb-6 w-fit max-w-full">
      <div
        ref={scrollerRef}
        {...hoverHandlers}
        onScroll={updateEdges}
        role="group"
        aria-label="Filter projects by industry"
        className="flex gap-1 relative overflow-x-auto overscroll-x-contain rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <ProximityChip />
        {TABS.map((tab) => {
          const active = tab.value === value;
          const Icon = tab.icon;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              title={tab.label}
              onClick={(event) => {
                onChange(tab.value);
                event.currentTarget.scrollIntoView({
                  behavior: reduceMotion ? 'auto' : 'smooth',
                  inline: 'center',
                  block: 'nearest',
                });
              }}
              data-proximity=""
              className={cn(
                'relative flex size-11 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap sm:h-10 sm:w-auto sm:px-4',
                'transition-[color,transform] duration-150 ease-out active:scale-[0.96] motion-reduce:transition-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                active
                  ? 'text-foreground'
                  : 'text-[color-mix(in_oklab,var(--muted-foreground),var(--foreground)_calc(var(--p,0)*100%))]',
              )}
            >
              <Icon className="relative size-4" aria-hidden="true" />
              <span className="relative max-sm:sr-only">{tab.label}</span>
              {active && (
                <motion.span
                  aria-hidden="true"
                  layoutId="industry-tab-line"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', duration: 0.35, bounce: 0 }}
                  className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-0.5 w-4 rounded-full bg-foreground sm:inset-x-4 sm:mx-0 sm:w-auto"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
