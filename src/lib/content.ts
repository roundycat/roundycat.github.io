import { existsSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { NewsItem } from '../data/site';
import { localePath, type Lang } from './i18n';

// draft: true 인 항목은 개발 서버에서만 보입니다.
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

// 배포용 빌드에서 예시가 남아 있으면 멈춥니다. (npm run build 앞의 검사를 건너뛰고 astro build 를 바로 실행해도 걸리게 합니다.)
const allowExamples = process.env.ALLOW_EXAMPLES === '1';

export function assertNoExamples(labels: string[]) {
  if (!import.meta.env.PROD || allowExamples || labels.length === 0) return;
  throw new Error(
    `아직 예시 내용이 남아 있습니다: ${labels.join(', ')}\n` +
      '본인 내용으로 바꾸고 example: true 를 지우세요. 예시가 남은 채로 빌드하려면 ALLOW_EXAMPLES=1 을 붙이세요.',
  );
}

export async function getProjects() {
  const projects = await getCollection('projects', visible);
  assertNoExamples(projects.filter((p) => p.data.example).map((p) => `projects/${p.id}`));
  return projects.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

// 최신 글이 앞에 옵니다. 같은 날 쓴 글은 파일 이름 순서로 두어 빌드할 때마다 순서가 바뀌지 않게 합니다.
export async function getNotes() {
  const notes = await getCollection('notes', visible);
  assertNoExamples(notes.filter((n) => n.data.example).map((n) => `notes/${n.id}`));
  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

// 목록과 상세 페이지에 쓰는 프로젝트 한 건. 한국어와 영어가 같은 모양입니다.
export interface ProjectView {
  id: string;
  lang: Lang;
  // 상세 페이지 주소. 한국어는 '/projects/x/', 영어는 '/en/projects/x/'
  href: string;
  title: string;
  summary: string;
  period?: string;
  context: string;
  team?: string;
  stack: string[];
  links: { label: string; href: string }[];
  example: boolean;
  // 본문을 그릴 때 쓰는 원래 항목
  entry: CollectionEntry<'projects'> | CollectionEntry<'projectsEn'>;
}

// 그 언어로 볼 수 있는 프로젝트를 순서대로 돌려줍니다.
// 영어는 src/content/projects-en 에 같은 이름의 파일이 있는 프로젝트만 나옵니다.
// 기간, 사용한 도구, 순서는 한국어 파일의 것을 쓰고, 영어 파일에 링크가 없으면 한국어 파일의 링크를 씁니다.
export async function getProjectViews(lang: Lang): Promise<ProjectView[]> {
  const projects = await getProjects();
  if (lang === 'ko') {
    return projects.map((p) => ({
      id: p.id,
      lang,
      href: localePath(lang, `/projects/${p.id}/`),
      title: p.data.title,
      summary: p.data.summary,
      period: p.data.period,
      context: p.data.context,
      team: p.data.team,
      stack: p.data.stack,
      links: p.data.links,
      example: p.data.example,
      entry: p,
    }));
  }

  const english = new Map((await getCollection('projectsEn', visible)).map((e) => [e.id, e]));
  // 짝이 되는 한국어 파일이 아예 없으면(이름을 다르게 적은 경우) 영어 페이지가 조용히 사라지지 않게 빌드를 멈춥니다.
  // 한국어 쪽이 초안이라 빠진 경우는 영어 페이지도 같이 숨깁니다.
  const known = new Set(projects.map((p) => p.id));
  const orphans = [...english.keys()].filter((id) => !known.has(id) && !existsSync(`src/content/projects/${id}.md`));
  if (orphans.length > 0) {
    throw new Error(
      `영어 프로젝트(src/content/projects-en)에 짝이 되는 한국어 프로젝트가 없습니다: ${orphans.join(', ')}\n` +
        '파일 이름이 src/content/projects 의 한국어 파일과 같아야 합니다. 한국어 프로젝트를 지웠다면 이 영어 파일도 지워 주세요.',
    );
  }
  return projects.flatMap((p) => {
    const e = english.get(p.id);
    if (!e) return [];
    return [
      {
        id: p.id,
        lang,
        href: localePath(lang, `/projects/${p.id}/`),
        title: e.data.title,
        summary: e.data.summary,
        period: p.data.period,
        context: e.data.context,
        team: e.data.team,
        stack: p.data.stack,
        links: e.data.links.length > 0 ? e.data.links : p.data.links,
        example: p.data.example,
        entry: e,
      },
    ];
  });
}

// 사이트 안에 실제로 있는 페이지 주소. 손으로 적은 내부 링크 검사와 sitemap 에 같이 씁니다.
// 글이 하나도 없는 동안에는 /notes/ 를 넣지 않습니다(그 페이지는 검색에서 빼 둡니다).
// 영어 프로젝트가 하나도 없는 동안에는 /en/projects/ 도 넣지 않습니다.
export async function sitePaths(): Promise<string[]> {
  const [projects, notes, english] = await Promise.all([getProjects(), getNotes(), getProjectViews('en')]);
  return [
    '/',
    '/projects/',
    ...projects.map((p) => `/projects/${p.id}/`),
    ...(notes.length > 0 ? ['/notes/', ...notes.map((n) => `/notes/${n.id}/`)] : []),
    '/en/',
    ...(english.length > 0 ? ['/en/projects/', ...english.map((p) => p.href)] : []),
  ];
}

// '2026.03 – 2026.06' 에서 끝나는 해를 꺼냅니다.
export function projectYear(period = ''): string {
  const years = period.match(/\d{4}/g);
  return years ? years[years.length - 1] : '';
}

function monthIndex(date: string): number {
  const m = /^(\d{4})\.(0[1-9]|1[0-2])$/.exec(date);
  if (!m) throw new Error(`소식(src/data/news.json) 날짜는 '2026.11' 처럼 연도.월 형식으로 써 주세요: '${date}'`);
  return Number(m[1]) * 12 + Number(m[2]) - 1;
}

// 최근 12개월 안의 소식만 최신순으로 최대 4개. 기준은 빌드하는 날(한국 시간)의 달입니다.
export function recentNews(items: NewsItem[], now: Date): NewsItem[] {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const nowMonth = kst.getUTCFullYear() * 12 + kst.getUTCMonth();
  return items
    .filter((item) => nowMonth - monthIndex(item.date) < 12)
    .sort((a, b) => monthIndex(b.date) - monthIndex(a.date))
    .slice(0, 4);
}
