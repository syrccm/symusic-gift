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
  /** R2 의 gift/{slug}/ 아래 파일명 */
  audio: { mp3: string; wav: string };
  /** public/covers/ 안 이미지 파일명 */
  cover?: string;
  theme?: ThemeKey;
}
