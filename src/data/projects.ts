import type { Key } from './i18n';

export type Category = 'js' | 'dotnet' | 'python';

export interface Project {
  id: string;
  title: string;
  titleKey?: Key;
  desc: Key;
  cats: Category[];
  tags: (Key | { text: string })[];
  techs: string[];
  url: string;
  /** El sitio no permite iframe: la vista previa muestra la captura. */
  embed: boolean;
  riwi?: boolean;
}

export const projects: Project[] = [
  { id: 'stockpro', title: 'StockPro · Inventario', titleKey: 'p6.title', desc: 'p6.desc', cats: ['js'], tags: ['tag.new', 'tag.spa', 'tag.public'], techs: ['JavaScript', 'Vite', 'LocalStorage', 'XLSX / CSV', 'SVG'], url: 'https://inventario-project-chi.vercel.app/', embed: true, riwi: true },
  { id: 'raccoon', title: 'Raccoon Survey', desc: 'raccoon.desc', cats: ['js', 'python'], tags: ['tag.combarranquilla', 'tag.public'], techs: ['Python', 'TailwindCSS', 'JavaScript', 'MySQL'], url: 'https://github.com/Javi-CD/raccoon-survey', embed: false },
  { id: 'neko', title: 'Neko Readme', desc: 'neko.desc', cats: ['js'], tags: ['tag.personal', 'tag.public'], techs: ['TypeScript', 'React'], url: 'https://neko-readme.vercel.app/', embed: true },
  { id: 'firmeza', title: 'FirmezaERP', desc: 'firmeza.desc', cats: ['dotnet'], tags: ['tag.enterprise', { text: 'ERP' }], techs: ['C#', '.NET', 'ASP.NET Core', 'PostgreSQL', 'xUnit', 'Docker'], url: 'https://firmeza-client.onrender.com', embed: true, riwi: true },
  { id: 'nuzthemes', title: 'NuzThemes', desc: 'nuzthemes.desc', cats: ['js'], tags: ['tag.personal', 'tag.public'], techs: ['TypeScript', 'Angular'], url: 'https://nuz-themes.vercel.app/', embed: false },
  { id: 'monitor', title: 'Monitor PC', desc: 'monitor.desc', cats: ['dotnet'], tags: ['tag.personal', 'tag.public'], techs: ['C#', '.NET', 'Avalonia UI', 'Linux'], url: 'https://github.com/ivandev23/MonitorPC/releases', embed: false, riwi: true },
  { id: 'andwhy', title: 'AndWhyStudysCsharp', desc: 'andwhystudys.desc', cats: ['js', 'dotnet'], tags: ['tag.personal', 'tag.public'], techs: ['React', 'TypeScript', 'C# / .NET', 'Vercel'], url: 'https://and-why-studys-csharp.vercel.app/', embed: true },
  { id: 'bookonc', title: 'BookonC', desc: 'bookonc.desc', cats: ['js'], tags: ['tag.personal', 'tag.public'], techs: ['React', 'TypeScript'], url: 'https://bookon-c.vercel.app/', embed: true },
  { id: 'websec', title: 'Web Security Scanner', desc: 'p5.desc', cats: ['python'], tags: ['tag.cli', 'tag.public'], techs: ['Python', 'Flask', 'Pipeline'], url: 'https://themperz.vercel.app', embed: true },
  { id: 'medic', title: 'Medic-Taste', desc: 'p4.desc', cats: ['js', 'python'], tags: ['tag.public'], techs: ['Node.js', 'MySQL', 'Python'], url: 'https://medic-taste-cinw.vercel.app/#hero', embed: true, riwi: true },
  { id: 'clima', title: 'ClimaSpace', desc: 'climaspace.desc', cats: ['dotnet'], tags: [], techs: ['.NET 10', 'Angular 19', 'PostgreSQL', 'Tailwind CSS'], url: 'https://climaspace.onrender.com/viento', embed: true, riwi: true },
  { id: 'thornhill', title: 'Thornhill', desc: 'p2.desc', cats: ['js'], tags: ['tag.landing', 'tag.public'], techs: ['HTML', 'CSS', 'JavaScript'], url: 'https://ivandev23.github.io/Thornhill-landing-page/', embed: true, riwi: true },
];
