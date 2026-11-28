// 청첩장 머리에 놓는 꽃 스프레이 선화. 한쪽으로 흐르는 가지에 크기가 다른 매화 세 송이와 봉오리.
// 선이 형태를 잡고, 꽃과 잎 안쪽은 옅은 물빛으로 채운다. 굵기를 달리해 펜으로 그린 느낌을 낸다.

/** 잎: 길이와 폭을 달리해 버들잎부터 둥근 잎까지 */
function leafPath(len: number, w: number): string {
  return `M0 0C${len * 0.22} ${-w} ${len * 0.68} ${-w * 1.05} ${len} 0C${len * 0.7} ${w * 0.8} ${len * 0.24} ${w * 0.95} 0 0Z`;
}

/** [x, y, 각도, 길이, 폭] */
const LEAVES: [number, number, number, number, number][] = [
  [38, 146, -165, 36, 7],
  [50, 137, 150, 26, 9],
  [64, 127, -138, 31, 6],
  [82, 117, 168, 22, 8],
  [96, 110, -118, 19, 7],
  [92, 76, -150, 25, 7],
  [128, 72, -112, 21, 7],
  [170, 66, -58, 23, 8],
  [176, 94, -32, 29, 7],
  [196, 95, 28, 24, 8],
  [214, 97, -42, 33, 6],
  [236, 94, 32, 22, 7],
  [256, 87, -26, 27, 6],
  [272, 81, 12, 16, 5],
];

function Leaf({ x, y, angle, len, w }: { x: number; y: number; angle: number; len: number; w: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path className="sp-leaf" d={leafPath(len, w)} pathLength={1} />
      <path className="sp-vein" d={`M${len * 0.12} 0Q${len * 0.5} ${-w * 0.15} ${len * 0.82} 0`} pathLength={1} />
    </g>
  );
}

/** 매화 꽃잎: 끝이 살짝 패인 둥근 잎 */
function petalPath(r: number): string {
  return `M0 0C${-r * 0.62} ${-r * 0.3} ${-r * 0.66} ${-r * 0.98} ${-r * 0.16} ${-r}Q0 ${-r * 0.9} ${r * 0.16} ${-r}C${r * 0.66} ${-r * 0.98} ${r * 0.62} ${-r * 0.3} 0 0Z`;
}

function Blossom({ x, y, r, turn = 0, double = false }: { x: number; y: number; r: number; turn?: number; double?: boolean }) {
  const angles = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {angles.map((angle) => (
        <path key={angle} className="sp-petal" d={petalPath(r)} transform={`rotate(${angle})`} pathLength={1} />
      ))}
      {double &&
        angles.map((angle) => (
          <path key={`in-${angle}`} className="sp-petal sp-petal-in" d={petalPath(r * 0.58)} transform={`rotate(${angle + 36})`} pathLength={1} />
        ))}
      {angles.map((angle) => (
        <g key={`st-${angle}`} transform={`rotate(${angle + 18})`}>
          <path className="sp-vein" d={`M0 ${-r * 0.2}V${-r * 0.42}`} pathLength={1} />
          <circle className="sp-berry" cy={-r * 0.46} r={r * 0.045 + 0.4} />
        </g>
      ))}
      <circle className="sp-heart" r={r * 0.13} />
    </g>
  );
}

function Bud({ x, y, angle, size }: { x: number; y: number; angle: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path className="sp-bud" d="M0 0C-5-4-5-11 0-15C5-11 5-4 0 0Z" pathLength={1} />
      <path className="sp-stem sp-fine" d="M0 0C-3-1-5-3-6-6M0 0C3-1 5-3 6-6" pathLength={1} />
    </g>
  );
}

export default function Sprig({ className }: { className?: string }) {
  return (
    <svg className={className ? `sp ${className}` : 'sp'} viewBox="0 36 300 124" aria-hidden="true" focusable="false">
      {/* 가지 */}
      <path className="sp-stem" d="M24 152C66 122 108 102 150 97C190 92 232 100 280 79" pathLength={1} />
      <path className="sp-stem sp-fine" d="M120 103Q112 86 108 70M186 95Q192 78 196 68M222 98Q232 85 237 74M70 121Q67 110 71 101M250 90Q257 74 262 65" pathLength={1} />
      <path className="sp-stem sp-fine" d="M24 152C15 156 10 148 17 145C21 144 22 148 19 149M280 79C288 75 292 83 285 86" pathLength={1} />
      {LEAVES.map(([x, y, angle, len, w]) => (
        <Leaf key={`${x}-${y}`} x={x} y={y} angle={angle} len={len} w={w} />
      ))}
      {/* 꽃과 봉오리 */}
      <Blossom x={108} y={62} r={17} turn={-14} />
      <Blossom x={152} y={80} r={27} turn={8} double />
      <Blossom x={197} y={60} r={13} turn={20} />
      <Bud x={237} y={74} angle={18} size={1} />
      <Bud x={71} y={101} angle={-22} size={0.85} />
      <Bud x={262} y={65} angle={30} size={0.7} />
      {/* 열매 */}
      <circle className="sp-berry" cx="84" cy="96" r="1.9" />
      <circle className="sp-berry" cx="90" cy="92" r="1.4" />
      <circle className="sp-berry" cx="214" cy="80" r="1.7" />
      <circle className="sp-berry" cx="219" cy="76" r="1.2" />
      <circle className="sp-berry" cx="46" cy="128" r="1.5" />
    </svg>
  );
}
