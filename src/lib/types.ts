export type ThemeKey = 'purple' | 'rose' | 'gold' | 'blue' | 'green';

/** gifts/{slug}.json 하나의 모양 */
export interface Gift {
  slug: string;
  title: string;
  names: string;
  date: string;
  message: string;
  from: string;
  /** 빈 문자열은 절 구분 */
  lyrics: string[];
  /** R2 버킷의 {slug}/ 아래 파일명 */
  audio: { mp3: string; wav: string };
  /** 곡 제목. 있으면 가사 카드 머리글과 미리보기 설명에 쓰인다 */
  song?: string;
  /** public/covers/ 안 이미지 파일명 */
  cover?: string;
  theme?: ThemeKey;
}
