import type { ReactNode } from 'react';
import './GiftPage.css';
import { getGiftTheme } from '../lib/giftThemes';
import { usePageColor } from '../lib/usePageColor';

/** 선물이 없는 화면(첫 화면, 주소 오류)의 틀. 선물 페이지의 기본 색과 상단 막대를 그대로 쓴다. */
export default function PlainPage({ children }: { children: ReactNode }) {
  const theme = getGiftTheme(undefined);
  usePageColor(theme.bg);

  return (
    <div className="gp gp-plain" style={theme.vars as React.CSSProperties}>
      <header className="gp-bar">
        <span className="gp-brand">
          <i aria-hidden="true" />
          SY Music
        </span>
        <span className="gp-bar-tag">축하곡 선물</span>
      </header>
      <main className="gp-plain-main">{children}</main>
    </div>
  );
}
