import { toStanzas } from './gift';

export interface Stanza {
  lines: string[];
  /** 같은 내용이 두 번 이상 나오는 절(후렴) */
  refrain: boolean;
}

/** 가사를 절로 묶고, 첫 줄이 되풀이되는 절을 후렴으로 표시한다. */
export function stanzasWithRefrain(lyrics: string[]): Stanza[] {
  const stanzas = toStanzas(lyrics);
  const counts = new Map<string, number>();
  for (const lines of stanzas) {
    const key = lines[0]?.trim() ?? '';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return stanzas.map((lines) => ({
    lines,
    refrain: (counts.get(lines[0]?.trim() ?? '') ?? 0) > 1,
  }));
}
