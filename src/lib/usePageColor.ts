import { useEffect } from 'react';

/** 휴대폰 상단 막대와 화면 끝 여백을 페이지 색에 맞춘다. 화면을 떠나면 원래대로 돌린다. */
export function usePageColor(color: string) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previousMeta = meta?.content;
    const previousBody = document.body.style.backgroundColor;
    if (meta) meta.content = color;
    document.body.style.backgroundColor = color;
    return () => {
      if (meta && previousMeta !== undefined) meta.content = previousMeta;
      document.body.style.backgroundColor = previousBody;
    };
  }, [color]);
}
