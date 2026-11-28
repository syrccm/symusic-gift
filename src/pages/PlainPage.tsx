import type { ReactNode } from 'react';
import './GiftPage.css';
import { usePageColor } from '../lib/usePageColor';
import { PAPER } from './GiftPage';
import Sprig from './Sprig';

/** 선물이 없는 화면(첫 화면, 주소 오류)의 틀. 선물 페이지와 같은 종이와 꽃가지를 쓴다. */
export default function PlainPage({ children }: { children: ReactNode }) {
  usePageColor(PAPER);

  return (
    <div className="gp gp-plain">
      <main className="gp-paper">
        <Sprig className="gp-sprig" />
        {children}
      </main>
    </div>
  );
}
