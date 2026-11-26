// 한글 이름 → 로마자 (국어의 로마자 표기법).
// 인명은 음절 사이의 소리 변화를 적지 않으므로 글자마다 그대로 옮긴다.

const INITIALS = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const VOWELS = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
];
const FINALS = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't',
];

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;

/** 한글·영문·숫자로 된 이름을 소문자 로마자로 바꾼다. 바꿀 수 없는 글자가 있으면 빈 문자열. */
export function romanize(name: string): string {
  let result = '';
  for (const char of name.trim().replace(/\s+/g, '')) {
    const code = char.charCodeAt(0);
    if (code >= HANGUL_START && code <= HANGUL_END) {
      const index = code - HANGUL_START;
      result += INITIALS[Math.floor(index / 588)] + VOWELS[Math.floor((index % 588) / 28)] + FINALS[index % 28];
    } else if (/^[a-zA-Z0-9]$/.test(char)) {
      result += char.toLowerCase();
    } else {
      return '';
    }
  }
  return result;
}

/**
 * 선물 코드에 쓸 이름. 한글 세 글자 이상이면 첫 글자를 성으로 보고 뺀다("이아림" → "arim").
 * 두 글자 이하는 그대로 옮긴다("아림" → "arim").
 */
export function romanizeGivenName(name: string): string {
  const compact = name.trim().replace(/\s+/g, '');
  const allHangul = /^[가-힣]+$/.test(compact);
  return romanize(allHangul && compact.length >= 3 ? compact.slice(1) : compact);
}
