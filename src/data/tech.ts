import * as si from 'simple-icons';
import type { Key } from './i18n';

export interface Tech { name: string; tip: Key; path?: string; mono?: string }

const icon = (name: string, tip: Key, i: { path: string }): Tech => ({ name, tip, path: i.path });

export const groups: { label: Key; items: Tech[] }[] = [
  { label: 'tech.l1', items: [
    { name: 'C#', tip: 'tip.cs', mono: 'C#' },
    icon('.NET', 'tip.dotnet', si.siDotnet), icon('C++', 'tip.cpp', si.siCplusplus), icon('Python', 'tip.python', si.siPython),
    icon('Node.js', 'tip.nodejs', si.siNodedotjs), icon('Next.js', 'tip.nextjs', si.siNextdotjs),
    icon('TypeScript', 'tip.ts', si.siTypescript), icon('JavaScript', 'tip.js', si.siJavascript),
  ] },
  { label: 'tech.l2', items: [
    { name: 'Azure', tip: 'tip.azure', mono: 'Az' },
    icon('Docker', 'tip.docker', si.siDocker), icon('Ubuntu', 'tip.ubuntu', si.siUbuntu), icon('Linux', 'tip.linux', si.siLinux),
    icon('Git', 'tip.git', si.siGit), icon('GitHub', 'tip.github', si.siGithub),
    icon('PostgreSQL', 'tip.postgres', si.siPostgresql), icon('MySQL', 'tip.mysql', si.siMysql),
  ] },
  { label: 'tech.l3', items: [
    icon('React', 'tip.react', si.siReact), icon('Angular', 'tip.angular', si.siAngular), icon('Astro', 'tip.astro', si.siAstro),
    icon('HTML', 'tip.html', si.siHtml5), icon('CSS', 'tip.css', si.siCss), icon('Tailwind CSS', 'tip.tailwind', si.siTailwindcss),
    icon('Bootstrap', 'tip.bootstrap', si.siBootstrap), icon('MongoDB', 'tip.mongodb', si.siMongodb), icon('SQLite', 'tip.sqlite', si.siSqlite),
  ] },
];
