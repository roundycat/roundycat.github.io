// 한국어 페이지는 주소 맨 앞에, 영어 페이지는 /en/ 아래에 있습니다.
//   /            ↔ /en/
//   /projects/   ↔ /en/projects/
//   /projects/x/ ↔ /en/projects/x/   (src/content/projects-en/x.md 가 있을 때만)
// 글(/notes/)은 한국어로만 있습니다.

export type Lang = 'ko' | 'en';

export const other = (lang: Lang): Lang => (lang === 'ko' ? 'en' : 'ko');

// '/projects/' 를 그 언어의 주소로 바꿉니다. 영어는 '/en/projects/' 입니다.
export function localePath(lang: Lang, path: string): string {
  return lang === 'en' ? `/en${path}` : path;
}

// 영어 화면에 남겨 둔 한글(단체 이름 등)을 화면 낭독기가 한국어로 읽도록 조각으로 나눕니다.
// 'YSA (연세창업전략학회, a society)' → 'YSA (' + [연세창업전략학회] + ', a society)'
export function splitHangul(text: string): { text: string; ko: boolean }[] {
  return text
    .split(/([가-힣ㄱ-ㅎㅏ-ㅣ]+)/)
    .map((piece, i) => ({ text: piece, ko: i % 2 === 1 }))
    .filter((piece) => piece.text);
}

// 화면에 고정으로 들어가는 말. 내용(소개, 목록, 프로젝트)은 src/data 와 src/content 에 있습니다.
export const ui = {
  ko: {
    skip: '본문으로 건너뛰기',
    navLabel: '사이트 메뉴',
    // 다른 언어로 가는 링크에 보이는 말
    switchTo: 'English',
    projects: '프로젝트',
    notes: '글',
    publications: '논문 및 발표',
    awards: '수상',
    activities: '활동',
    news: '소식',
    reading: '읽고 있는 논문',
    period: '기간',
    context: '형태',
    stack: '사용한 도구',
    links: '링크',
    backToProjects: '프로젝트 목록으로',
  },
  en: {
    skip: 'Skip to content',
    navLabel: 'Site',
    switchTo: '한국어',
    projects: 'Projects',
    notes: 'Notes',
    publications: 'Papers and presentations',
    awards: 'Awards',
    activities: 'Activities',
    news: 'News',
    reading: 'Reading',
    period: 'Period',
    context: 'Context',
    stack: 'Tools',
    links: 'Links',
    backToProjects: 'All projects',
  },
} as const;
