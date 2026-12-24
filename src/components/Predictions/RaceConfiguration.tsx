import { useId, useLayoutEffect, useRef, useState } from 'react';
import styles from './RaceConfiguration.module.css';

const simulations = [
  { value: 'auto', title: 'Position-based', description: 'Draw within 2 positions. Otherwise, higher-ranked team wins.' },
  { value: 'draws', title: 'Automatic Draws', description: 'All remaining unselected fixtures end in draws.' },
] as const;

const displays = [
  { value: 'mini', title: 'Mini table', description: 'Display only your selected teams.' },
  { value: 'full', title: 'Full table', description: 'Display all teams in the league.' },
] as const;

interface Props {
  simulation: 'auto' | 'draws';
  display: 'mini' | 'full';
  onSimulationChange: (value: Props['simulation']) => void;
  onDisplayChange: (value: Props['display']) => void;
}

type Connection = { x1: number; y1: number; x2: number; y2: number };

export default function RaceConfiguration({ simulation, display, onSimulationChange, onDisplayChange }: Props) {
  const id = useId();
  const [showInfo, setShowInfo] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const updateSelection = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const root = container.current!;
    const line = path.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current: Connection | null = null;
    let frame = 0;

    function draw(point: Connection) {
      current = point;
      const { x1, y1, x2, y2 } = point;
      const mid = (x1 + x2) / 2;
      // Horizontal tangents produce a straight segment when the rows match.
      line.setAttribute('d', `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`);
    }

    function measure(animate: boolean) {
      const svg = line.ownerSVGElement!.getBoundingClientRect();
      if (!svg.width) {
        cancelAnimationFrame(frame);
        current = null;
        return;
      }
      const selected = root.querySelectorAll('input:checked');
      const left = selected[0].getBoundingClientRect();
      const right = selected[1].getBoundingClientRect();
      const target = {
        x1: left.left + left.width / 2 - svg.left,
        y1: left.top + left.height / 2 - svg.top,
        x2: right.left + right.width / 2 - svg.left,
        y2: right.top + right.height / 2 - svg.top,
      };
      const from = current;
      cancelAnimationFrame(frame);
      if (!animate || !from || motion.matches) {
        draw(target);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - start) / 300));
        const eased = t * t * (3 - 2 * t);
        draw({
          ...target,
          y1: from.y1 + (target.y1 - from.y1) * eased,
          y2: from.y2 + (target.y2 - from.y2) * eased,
        });
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    const align = () => measure(false);
    // Observe layout separately so selection changes do not restart the observer.
    const observer = new ResizeObserver(align);
    observer.observe(root);
    root.querySelectorAll('label, h4, svg').forEach(element => observer.observe(element));
    motion.addEventListener('change', align);
    updateSelection.current = () => measure(true);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', align);
      updateSelection.current = null;
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    updateSelection.current?.();
  }, [simulation, display]);

  function group<T extends string>(
    title: string,
    name: string,
    options: readonly { value: T; title: string; description: string }[],
    value: T,
    change: (value: T) => void,
    help?: string,
  ) {
    return (
      <div className={styles.group} role="radiogroup" aria-labelledby={name}>
        <div className="relative flex items-center justify-center gap-1">
          <h4 id={name} className="text-center text-[13px] font-semibold text-white sm:text-base">{title}</h4>
          {help && (
            <>
              <button
                type="button"
                aria-label="About match simulation"
                aria-describedby={id + '-help'}
                className="relative top-px inline-flex shrink-0 items-center justify-center text-neutral-400 before:absolute before:-inset-1.5 hover:text-white focus-visible:outline-white"
                onPointerEnter={event => { if (event.pointerType === 'mouse') setShowInfo(true); }}
                onPointerLeave={event => { if (event.pointerType === 'mouse') setShowInfo(false); }}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setShowInfo(true); }}
                onBlur={() => setShowInfo(false)}
                onClick={event => {
                  event.currentTarget.focus();
                  setShowInfo(true);
                }}
                onKeyDown={event => { if (event.key === 'Escape') setShowInfo(false); }}
              >
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <circle cx="8" cy="8" r="6.5" />
                  <path d="M8 7v4M8 4.8v.2" strokeLinecap="round" />
                </svg>
              </button>
              <span
                id={id + '-help'}
                role="tooltip"
                hidden={!showInfo}
                className="absolute left-0 top-full z-10 mt-1 w-[min(26rem,calc(100vw-3rem))] rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-2 text-xs leading-relaxed text-neutral-100 sm:text-sm"
              >
                {help}
              </span>
            </>
          )}
        </div>
        {options.map(option => (
          <label key={option.value} className={styles.card}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => change(option.value)}
            />
            <span className="text-xs font-semibold text-white sm:text-sm">{option.title}</span>
            <span className="mt-1 text-[11px] leading-snug text-neutral-400 sm:text-[13px] sm:leading-relaxed">{option.description}</span>
          </label>
        ))}
      </div>
    );
  }

  const marker = `url(#${id}-indicator)`;
  return (
    <div ref={container} className={styles.selector}>
      {group(
        'Match Simulation', id + '-simulation', simulations, simulation, onSimulationChange,
        "Choose how matches between two teams you haven't selected are automatically resolved.",
      )}
      {group('Standings Display', id + '-display', displays, display, onDisplayChange)}
      <svg aria-hidden="true" className={styles.connector}>
        <defs>
          <marker id={id + '-indicator'} markerUnits="userSpaceOnUse" markerWidth="20" markerHeight="20" refX="10" refY="10">
            <circle cx="10" cy="10" r="9" fill="#111" stroke="#f7e479" strokeWidth="2" />
            <circle cx="10" cy="10" r="5" fill="#f7e479" />
          </marker>
        </defs>
        <path ref={path} fill="none" stroke="#f7e479" strokeWidth="2" markerStart={marker} markerEnd={marker} />
      </svg>
    </div>
  );
}
