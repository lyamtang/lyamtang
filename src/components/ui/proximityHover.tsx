import type { PointerEvent } from 'react';

// The chip is one object: its leading edge arrives quickly and the trailing edge catches up
// later, so it stretches while travelling and settles at exactly the target item's size.
const LEAD_MS = 420;
const TRAIL_MS = 640;
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function pickIndex(items: HTMLElement[], x: number) {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  items.forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    const distance = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  });
  return best;
}

function track(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const root = event.currentTarget;
  const chip = root.querySelector<HTMLElement>('[data-proximity-chip]');
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-proximity]'));
  if (!chip || items.length === 0) return;

  const index = pickIndex(items, event.clientX);
  const entering = chip.style.opacity !== '1';
  if (!entering && chip.dataset.index === String(index)) return;

  const previous = Number(chip.dataset.index ?? index);
  chip.dataset.index = String(index);
  items.forEach((el, i) => el.style.setProperty('--p', i === index ? '1' : '0'));

  const target = items[index];
  const left = target.offsetLeft;
  const right = root.clientWidth - (target.offsetLeft + target.offsetWidth);

  if (entering || reducedMotion()) {
    // Place instantly on first show so it never slides in from a stale spot.
    chip.style.transition = entering ? 'opacity 150ms ease-out' : 'none';
  } else {
    const movingRight = index > previous;
    const leftMs = movingRight ? TRAIL_MS : LEAD_MS;
    const rightMs = movingRight ? LEAD_MS : TRAIL_MS;
    chip.style.transition = `left ${leftMs}ms ${EASE}, right ${rightMs}ms ${EASE}, top ${LEAD_MS}ms ${EASE}, height ${LEAD_MS}ms ${EASE}, opacity 150ms ease-out`;
  }

  chip.style.left = `${left}px`;
  chip.style.right = `${right}px`;
  chip.style.top = `${target.offsetTop}px`;
  chip.style.height = `${target.offsetHeight}px`;
  chip.style.opacity = '1';
}

function leave(event: PointerEvent<HTMLElement>) {
  const root = event.currentTarget;
  root.querySelectorAll<HTMLElement>('[data-proximity]').forEach((el) => {
    el.style.setProperty('--p', '0');
  });
  const chip = root.querySelector<HTMLElement>('[data-proximity-chip]');
  if (!chip) return;
  chip.style.transition = 'opacity 200ms ease-out';
  chip.style.opacity = '0';
  delete chip.dataset.index;
}

/**
 * One rounded highlight that lives under the hovered `data-proximity` item and travels to the
 * next one as the cursor moves, with a lagging trailing edge so it reads as a single piece of
 * material being dragged. The hovered item gets `--p: 1` for text brightness. Mouse pointers only. Spread the result on a
 * `relative` row container that renders <ProximityChip /> as its first child.
 */
export function createProximityHover() {
  return { onPointerEnter: track, onPointerMove: track, onPointerLeave: leave };
}

export function ProximityChip() {
  return (
    <span
      aria-hidden="true"
      data-proximity-chip=""
      className="pointer-events-none absolute rounded-full bg-foreground/8 opacity-0"
    />
  );
}
