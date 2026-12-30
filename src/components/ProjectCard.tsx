import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github } from 'lucide-react';
import type { Project } from '@/data/projects';

export function ProjectCard({
  project: p,
  index,
  count,
}: {
  project: Project;
  index: number;
  count: number;
}) {
  return (
    <article
      className="scene"
      style={
        {
          '--desktop-preview': 'url(' + p.cover + ')',
          '--mobile-preview': 'url(/projects/portal/' + p.slug + '.jpg)',
        } as CSSProperties
      }
    >
      <div className="scene-title">
        <p>{p.category.split(' ·')[0]}</p>
        <h3>{p.name}</h3>
        <div className="font-mono tracking-widest text-sm">
          0{index + 1} <span className="opacity-65">/ 0{count}</span>
        </div>
      </div>
      <div className="scene-info">
        <p>{p.summary}</p>
        <p className="mt-3 text-xs text-white/80">{p.technologies.slice(0, 4).join(' · ')}</p>
        <Link
          to={'/projects/' + p.slug}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-200 px-5 py-3 text-sm font-semibold text-emerald-950 hover:bg-white"
        >
          Case study <ArrowUpRight size={16} />
        </Link>
        <div className="mt-3 flex gap-4 text-sm font-medium">
          {p.links.demo && (
            <a href={p.links.demo} target="_blank" rel="noopener noreferrer">
              Live demo ↗
            </a>
          )}
          {p.links.github && (
            <a href={p.links.github} target="_blank" rel="noopener noreferrer">
              <Github size={15} /> Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
