import type { Lang } from './i18n';
import { url } from './url';

// 첫 문단(src/data/profile.json 의 intro, introEn)에 쓰는 작은 표기법을 HTML로 바꿉니다.
//   [글자]{PS}, [글자]{OG}  ->  형광펜 주석 (바로 뒤 조사까지 한 덩어리로 묶어 줄이 바뀌어도 떨어지지 않게 합니다)
//   [글자](/주소/)          ->  링크
// 영어 첫 문단에서는 태그 이름만 다릅니다: [Hamin Jeoung]{PER}, [Yonsei University]{ORG}
// (한국어는 KLUE 개체명 태그, 영어는 CoNLL-2003 개체명 태그를 따릅니다. 색은 같습니다.)
const TOKENS = {
  ko: /\[([^\]]+)\]\{(PS|OG)\}([가-힣]*)|\[([^\]]+)\]\(([^)\s]+)\)/g,
  // 영어에서는 조사 대신 바로 뒤의 소유격('s)과 문장 부호를 묶습니다.
  en: /\[([^\]]+)\]\{(PER|ORG)\}((?:['’]s)?[.,;:!?)'"’”]*)|\[([^\]]+)\]\(([^)\s]+)\)/g,
} as const;

const TAGS: Record<string, { kind: 'ps' | 'og'; title: string }> = {
  PS: { kind: 'ps', title: '인명 (KLUE 개체명 태그 PS)' },
  OG: { kind: 'og', title: '기관 (KLUE 개체명 태그 OG)' },
  PER: { kind: 'ps', title: 'person (CoNLL-2003 entity tag PER)' },
  ORG: { kind: 'og', title: 'organization (CoNLL-2003 entity tag ORG)' },
};

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderInline(source: string, lang: Lang = 'ko'): string {
  let html = '';
  let last = 0;
  for (const match of source.matchAll(TOKENS[lang])) {
    const [whole, entity, label, particle, linkText, href] = match;
    html += escape(source.slice(last, match.index));
    if (entity) {
      const tag = TAGS[label];
      html +=
        `<span class="ent-run"><span class="ent ent--${tag.kind}" data-label="${label}" ` +
        `title="${tag.title}">${escape(entity)}</span>${escape(particle)}</span>`;
    } else {
      html += `<a href="${escape(url(href))}">${escape(linkText)}</a>`;
    }
    last = match.index + whole.length;
  }
  return html + escape(source.slice(last));
}

// 검색 결과나 메신저 미리보기에 쓸 순수한 문장
export function plainText(source: string, lang: Lang = 'ko'): string {
  return source.replace(TOKENS[lang], (_whole, entity, _tag, particle, linkText) =>
    entity ? entity + particle : linkText,
  );
}

// 표기법으로 읽히지 않고 남은 괄호가 있는지 봅니다. (예: 없는 태그 [서울]{LC}, 주소에 공백이 든 링크)
// 그대로 두면 화면에 괄호가 글자로 찍혀 나오므로 빌드를 멈추는 데 씁니다.
export function leftoverMarkup(source: string, lang: Lang = 'ko'): boolean {
  return /\]\{|\]\(/.test(source.replace(TOKENS[lang], ' '));
}

// 첫 문단 안의 사이트 내부 링크 ('/...') 목록. 없는 페이지를 가리키는지 확인할 때 씁니다.
export function internalLinks(source: string, lang: Lang = 'ko'): string[] {
  return [...source.matchAll(TOKENS[lang])].map((m) => m[5]).filter((href) => href?.startsWith('/'));
}
