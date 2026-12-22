// 마크다운 처리기(Sätteri)에 붙이는 작은 플러그인들입니다.
import katex from 'katex';

const renderMath = (tex, displayMode) =>
  katex.renderToString(tex, {
    displayMode,
    // 따로 한 줄에 쓰는 수식도 본문처럼 왼쪽에 맞춥니다.
    fleqn: true,
    throwOnError: false,
    output: 'htmlAndMathml',
  });

// $...$ 와 $$...$$ 수식을 빌드할 때 KaTeX HTML로 바꿉니다. 방문자 브라우저에서는 자바스크립트가 필요 없습니다.
export const katexMath = {
  name: 'katex-math',
  math(node, ctx) {
    ctx.replaceNode(node, { type: 'html', value: renderMath(node.value, true) });
  },
  inlineMath(node, ctx) {
    ctx.replaceNode(node, { type: 'html', value: renderMath(node.value, false) });
  },
};

// 영어 프로젝트 파일(src/content/projects-en)인지 봅니다. 영어 페이지에서만 달라지는 처리에 씁니다.
const isEnglish = (fileURL) => Boolean(fileURL?.pathname.includes('/src/content/projects-en/'));

// 표를 가로 스크롤 상자로 감쌉니다. 휴대폰에서 표가 화면 밖으로 넘치지 않게 합니다.
export const wrapTables = ({ fileURL }) => ({
  name: 'wrap-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['table-wrap'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: isEnglish(fileURL) ? 'Table' : '표',
        },
        children: [],
      });
    },
  },
});

// 각주 구역의 제목과 돌아가기 링크 이름은 astro.config.mjs 에 한국어로 적혀 있습니다.
// 영어 프로젝트에서는 영어로 바꿉니다.
export const englishFootnotes = ({ fileURL }) =>
  isEnglish(fileURL) && {
    name: 'english-footnotes',
    element: {
      filter: ['h2', 'a'],
      visit(node, ctx) {
        if (node.tagName === 'h2' && node.properties?.id === 'footnote-label') {
          ctx.replaceNode(node, { ...node, children: [{ type: 'text', value: 'Footnotes' }] });
        } else if (node.tagName === 'a' && 'dataFootnoteBackref' in (node.properties ?? {})) {
          const ref = String(node.properties.href ?? '').replace(/^.*fnref-/, '');
          ctx.setProperty(node, 'ariaLabel', `Back to reference ${ref}`);
        }
      },
    },
  };

// 닫는 따옴표나 괄호 바로 뒤의 조사가 다음 줄로 떨어지지 않게 붙여 둡니다.
// (‘논문’은 → ‘논문’ / 은 처럼 끊기는 것을 막습니다.)
// 'KLUE-NLI', 'GPT-3.5' 같은 이름도 하이픈에서 끊기지 않게 합니다. 코드 안은 건드리지 않습니다.
const WORD_JOINER = '⁠';
const GLUE_PARTICLE = /(['"‘’“”)\]])(?=[가-힣])/g;
const GLUE_HYPHEN = /([A-Za-z0-9])-(?=[A-Za-z0-9])/g;

// 코드 안의 글자는 건드리지 않습니다.
const insideCode = (node, ctx) => {
  for (let p = ctx.parent(node); p; p = ctx.parent(p)) {
    if (p.type === 'element' && (p.tagName === 'code' || p.tagName === 'pre')) return true;
  }
  return false;
};

export const glueParticles = ({ fileURL }) => ({
  name: 'glue-particles',
  text(node, ctx) {
    let value = node.value.replace(GLUE_PARTICLE, `$1${WORD_JOINER}`);
    // 영어 본문은 'three-person' 같은 보통 낱말이 대부분이라 하이픈은 그대로 둡니다.
    if (!isEnglish(fileURL)) value = value.replace(GLUE_HYPHEN, `$1-${WORD_JOINER}`);
    if (value === node.value || insideCode(node, ctx)) return;
    ctx.replaceNode(node, { type: 'text', value });
  },
});

// 영어 프로젝트 본문에 남겨 둔 한글(낱말 뜻풀이, 그림 안의 (가) (나) 표시)은
// 화면 낭독기가 한국어로 읽도록 표시합니다.
const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]+/g;
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const markKorean = ({ fileURL }) =>
  isEnglish(fileURL) && {
    name: 'mark-korean',
    text(node, ctx) {
      if (node.value.search(HANGUL) === -1 || insideCode(node, ctx)) return;
      const html = escapeHtml(node.value).replace(HANGUL, '<span lang="ko">$&</span>');
      ctx.replaceNode(node, { type: 'raw', value: html });
    },
  };

// 문장 안 수식과 바로 뒤 조사를 한 덩어리로 묶습니다. ($k$보다 → k / 보다 처럼 끊기지 않게)
export const glueMath = {
  name: 'glue-math',
  raw(node, ctx) {
    if (!node.value.startsWith('<span class="katex">')) return;
    const parent = ctx.parent(node);
    const index = ctx.indexOf(node);
    const next = parent && index !== undefined ? parent.children[index + 1] : undefined;
    if (!next || next.type !== 'text') return;
    const particle = /^[가-힣]+/.exec(next.value);
    if (!particle) return;
    ctx.replaceNode(next, { type: 'text', value: next.value.slice(particle[0].length) });
    ctx.replaceNode(node, { type: 'raw', value: `<span class="math-run">${node.value}${particle[0]}</span>` });
  },
};


// 글 안의 그림은 넓은 화면에서 최대 52rem 폭으로 보입니다(src/styles/prose.css 의 .prose > p:has(> img)).
// 브라우저가 화면 폭이 아니라 그 폭에 맞는 크기의 파일을 고르게 합니다. 폭을 바꾸면 그쪽과 같이 바꿉니다.
// 크기를 여러 개 만들지 않는 그림(다른 사이트의 그림, public 폴더의 그림)은 그대로 둡니다.
const IMAGE_SIZES = '(min-width: 64rem) 52rem, 100vw';

export const imageSizes = {
  name: 'image-sizes',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      const src = node.properties?.src;
      if (typeof src !== 'string' || /^([a-z][a-z0-9+.-]*:|\/)/i.test(src)) return;
      ctx.setProperty(node, 'sizes', IMAGE_SIZES);
    },
  },
};

// astro.config.mjs 에 base 를 설정했을 때, 글 안의 '/...' 링크와 이미지 주소 앞에도 base 를 붙입니다.
export function prefixBase(base) {
  const prefix = (base ?? '').replace(/\/$/, '');
  return {
    name: 'prefix-base',
    element: {
      filter: ['a', 'img'],
      visit(node, ctx) {
        if (!prefix) return;
        const key = node.tagName === 'a' ? 'href' : 'src';
        const value = node.properties?.[key];
        if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return;
        if (value === prefix || value.startsWith(`${prefix}/`)) return;
        ctx.setProperty(node, key, prefix + value);
      },
    },
  };
}
