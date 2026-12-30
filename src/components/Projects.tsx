import { useEffect, useRef, useState } from 'react';
import { useAnimationFrame, useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { Reveal, Section, SectionHeading } from '@/components/ui';
import { ProjectCard } from '@/components/ProjectCard';
import { projects } from '@/data/projects';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const count = projects.length;
const wrap = (index: number) => (index + count) % count;
const control =
  'grid size-11 place-items-center rounded-full border border-line-strong text-content transition-colors hover:bg-accent-soft hover:text-accent';
const pixelsPerSecond = 26;
const stepDuration = 520;

interface ManualStep {
  from: number;
  to: number;
  elapsed: number;
}

function visibleCards() {
  if (window.matchMedia('(min-width: 64rem)').matches) return 3;
  return window.matchMedia('(min-width: 48rem)').matches ? 2 : 1;
}

export function Projects() {
  const position = useRef(0);
  const step = useRef<ManualStep | null>(null);
  const track = useRef<HTMLUListElement>(null);
  const touch = useRef<React.Touch | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const inView = useInView(viewport);
  const reducedMotion = usePrefersReducedMotion();
  const [columns, setColumns] = useState(visibleCards);
  const [first, setFirst] = useState(0);
  const [paused, setPaused] = useState(reducedMotion);
  const [hovered, setHovered] = useState(false);
  const autoplay = inView && !paused && !hovered;

  useEffect(() => {
    const resize = () => setColumns(visibleCards());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (reducedMotion) setPaused(true);
  }, [reducedMotion]);

  // Keep partially visible cards clickable without tabbing into fully clipped ones.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute('inert', !entry.isIntersecting);
        }
      },
      { root: viewport.current },
    );
    for (const card of Array.from(track.current!.children)) {
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, []);

  function move(direction: -1 | 1) {
    const from = position.current;
    step.current = { from, to: Math.round(from) + direction, elapsed: 0 };
  }

  // Keep fractional progress in card widths, so hover and resizing never snap the row.
  useAnimationFrame((_, delta) => {
    const row = track.current;
    const manual = step.current;
    if (!row || (!autoplay && !manual)) return;

    const stride = row.offsetWidth / columns;
    if (!stride) return;
    if (manual) {
      manual.elapsed += delta;
      const t = reducedMotion ? 1 : Math.min(1, manual.elapsed / stepDuration);
      const eased = t * t * (3 - 2 * t);
      position.current = wrap(manual.from + (manual.to - manual.from) * eased);
      if (t === 1) step.current = null;
    } else {
      position.current = wrap(position.current + (delta * pixelsPerSecond) / (1000 * stride));
    }

    const leading = Math.floor(position.current);
    const fraction = position.current - leading;
    // Reorder the outgoing card and reset the track in the same paint.
    // Only the four original cards exist, even as the last one wraps to the first.
    if (row.dataset.leading !== String(leading)) {
      row.dataset.leading = String(leading);
      Array.from(row.children).forEach((card, index) => {
        (card as HTMLLIElement).style.order = String(wrap(index - leading));
      });
    }
    row.style.transform = 'translate3d(calc(-' + 100 * fraction + '% / var(--columns)), 0, 0)';
    const current = wrap(Math.round(position.current));
    if (current !== first) setFirst(current);
  });

  return (
    <Section id="projects">
      <div
        role="region"
        aria-roledescription="carousel"
        tabIndex={-1}
        aria-label="Projects"
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          if (e.target instanceof HTMLElement && e.target.closest('a')) {
            e.currentTarget.focus({ preventScroll: true });
          }
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <SectionHeading
          id="projects"
          eyebrow="Projects"
          title="Things I have built"
          description="Four projects, each with the story behind it, what problem it solves, what it taught me, and what I would do differently next time."
          action={
            <div className="flex items-center gap-2">
              <span
                className="mr-2 font-mono text-sm text-content-muted tabular-nums"
                aria-live={autoplay ? 'off' : 'polite'}
                aria-atomic="true"
              >
                <span className="sr-only">{projects[first].name}, </span>
                <span className="text-accent">{String(first + 1).padStart(2, '0')}</span> /{' '}
                {String(count).padStart(2, '0')}
              </span>
              <button
                className={control}
                type="button"
                aria-label="Previous project"
                onClick={() => move(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button
                className={control}
                type="button"
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                className={control}
                type="button"
                aria-label="Next project"
                onClick={() => move(1)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          }
        />
        <Reveal className="mt-6 md:mt-12">
          <div
            ref={viewport}
            className="-mx-2 overflow-x-clip px-2 touch-pan-y touch-pinch-zoom"
            onTouchStart={(e) => {
              touch.current = e.touches.length === 1 ? e.touches[0] : null;
            }}
            onTouchCancel={() => {
              touch.current = null;
            }}
            onTouchEnd={(e) => {
              const origin = touch.current;
              touch.current = null;
              if (!origin) return;
              const end = e.changedTouches[0];
              const dx = end.clientX - origin.clientX;
              if (
                Math.abs(dx) > 40 &&
                Math.abs(dx) > Math.abs(end.clientY - origin.clientY) * 1.4
              ) {
                move(dx < 0 ? 1 : -1);
              }
            }}
          >
            <ul
              ref={track}
              className="-mr-6 flex"
              style={{ '--columns': columns } as React.CSSProperties}
            >
              {projects.map((project) => (
                <li
                  key={project.slug}
                  className="shrink-0 pr-6"
                  style={{ width: 100 / columns + '%' }}
                >
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
