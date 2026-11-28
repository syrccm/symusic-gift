/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // 선물 페이지(DESIGN.md)와 같은 종이·먹색. 관리자 화면은 장식 없이 이 색만 쓴다.
      colors: {
        paper: '#fbf8f4',
        desk: '#efe8df',
        ink: '#3d3431',
        soft: '#6f625a',
        line: '#e2d6ca',
        band: '#f6ebe5',
        gold: '#c7ab86',
        accent: { DEFAULT: '#9c5751', deep: '#84463f' },
        danger: { DEFAULT: '#9f2d22', bg: '#fbeeec', line: '#ecc9c3' },
        warn: { DEFAULT: '#6b4f12', bg: '#fbf3e2', line: '#e8d5a9' },
        ok: { DEFAULT: '#2f5a35', bg: '#eef5ee', line: '#c6dbc8' },
      },
      fontFamily: {
        sans: [
          '"Pretendard Variable"',
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          '"Apple SD Gothic Neo"',
          '"Noto Sans KR"',
          '"Malgun Gothic"',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
