import * as si from 'simple-icons';
import type { Key } from './i18n';

export interface Tech {
  name: string;
  tip: Key;
  creator: string;
  creatorImg: string;
  path?: string;
  mono?: string;
}

const icon = (name: string, tip: Key, creator: string, creatorId: string, i: { path: string }): Tech => ({
  name,
  tip,
  creator,
  creatorImg: `img/creators/${creatorId}.webp`,
  path: i.path,
});

const azurePath =
  'M12.6 2.5H8.9a1.1 1.1 0 0 0-1 .7L1.3 19.8a.7.7 0 0 0 .65 1H5.8L12.6 2.5Zm1.4 0-2.2 7.8 2.8 6.3-6.4 4.2h13.8a.7.7 0 0 0 .65-1L15 3.2a1.1 1.1 0 0 0-1-.7Z';

const dockerPath =
  'M7 4.6h2.2v2H7Zm-2.7 2.5h2.2v2H4.3Zm2.7 0h2.2v2H7Zm2.7 0h2.2v2H9.7Zm-8.1 2.5h2.2v2H1.6Zm2.7 0h2.2v2H4.3Zm2.7 0h2.2v2H7Zm2.7 0h2.2v2H9.7Zm2.7 0h2.2v2h-2.2Zm10.3 1.5c-.6-.4-1.9-.5-2.9-.3-.2-1.4-1.1-2.5-2.1-3.3l-.4-.3-.3.4c-.5.8-.7 2.1-.6 3 .1.7.3 1.4.7 1.9-.6.3-1.5.5-2.4.5H.8l-.1.5c-.2 1.6.1 3.2.8 4.6 1 1.9 2.6 3.2 4.8 3.7 1.4.3 2.8.4 4.2.2 2.9-.3 5.5-1.5 7.4-3.7 1.1-1.3 1.9-2.8 2.4-4.4h.2c1.3 0 2.2-.5 2.7-1.4.2-.4.3-.8.3-1.2l-.8-.5ZM5.4 16.4a.85.85 0 1 1 0-1.7.85.85 0 0 1 0 1.7Z';

export const groups: { label: Key; items: Tech[] }[] = [
  { label: 'tech.l1', items: [
    { name: 'C#', tip: 'tip.cs', creator: 'Anders Hejlsberg', creatorImg: 'img/creators/hejlsberg.webp', mono: 'C#' },
    icon('.NET', 'tip.dotnet', 'Scott Guthrie', 'guthrie', si.siDotnet),
    icon('C++', 'tip.cpp', 'Bjarne Stroustrup', 'stroustrup', si.siCplusplus),
    icon('Python', 'tip.python', 'Guido van Rossum', 'vanrossum', si.siPython),
    icon('Node.js', 'tip.nodejs', 'Ryan Dahl', 'dahl', si.siNodedotjs),
    icon('Next.js', 'tip.nextjs', 'Guillermo Rauch', 'rauch', si.siNextdotjs),
    icon('TypeScript', 'tip.ts', 'Anders Hejlsberg', 'hejlsberg', si.siTypescript),
    icon('JavaScript', 'tip.js', 'Brendan Eich', 'eich', si.siJavascript),
  ] },
  { label: 'tech.l2', items: [
    { name: 'Azure', tip: 'tip.azure', creator: 'Dave Cutler', creatorImg: 'img/creators/cutler.webp', path: azurePath },
    { name: 'Docker', tip: 'tip.docker', creator: 'Solomon Hykes', creatorImg: 'img/creators/hykes.webp', path: dockerPath },
    icon('Ubuntu', 'tip.ubuntu', 'Mark Shuttleworth', 'shuttleworth', si.siUbuntu),
    icon('Linux', 'tip.linux', 'Linus Torvalds', 'torvalds', si.siLinux),
    icon('Git', 'tip.git', 'Linus Torvalds', 'torvalds', si.siGit),
    icon('GitHub', 'tip.github', 'Tom Preston-Werner', 'prestonwerner', si.siGithub),
    icon('PostgreSQL', 'tip.postgres', 'Michael Stonebraker', 'stonebraker', si.siPostgresql),
    icon('MySQL', 'tip.mysql', 'Michael Widenius', 'widenius', si.siMysql),
  ] },
  { label: 'tech.l3', items: [
    icon('React', 'tip.react', 'Jordan Walke', 'walke', si.siReact),
    icon('Angular', 'tip.angular', 'Miško Hevery', 'hevery', si.siAngular),
    icon('Astro', 'tip.astro', 'Fred K. Schott', 'schott', si.siAstro),
    icon('HTML', 'tip.html', 'Tim Berners-Lee', 'bernerslee', si.siHtml5),
    icon('CSS', 'tip.css', 'Håkon Wium Lie', 'wiumlie', si.siCss),
    icon('Tailwind CSS', 'tip.tailwind', 'Adam Wathan', 'wathan', si.siTailwindcss),
    icon('Bootstrap', 'tip.bootstrap', 'Mark Otto', 'otto', si.siBootstrap),
    icon('MongoDB', 'tip.mongodb', 'Eliot Horowitz', 'horowitz', si.siMongodb),
    icon('SQLite', 'tip.sqlite', 'D. Richard Hipp', 'hipp', si.siSqlite),
  ] },
];
