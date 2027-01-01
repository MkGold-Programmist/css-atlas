// Рисунки островов. У каждого шага своя постройка: серая, пока шаг не пройден.
const Tree = () => (
  <g>
    <path d="M-3 0h6v-16h-6z" fill="#8a5a3c" />
    <circle cy="-26" r="15" fill="#3fa66b" />
    <circle cx="-5" cy="-31" r="6" fill="#67c98d" />
  </g>
);
const Fir = () => (
  <g>
    <path d="M-3 0h6v-9h-6z" fill="#7a4d33" />
    <path d="m0-44 14 20H7l11 16h-36l11-16h-7Z" fill="#2f8f6d" />
  </g>
);
const House = () => (
  <g>
    <path d="M-17 0h34v-22h-34z" fill="#ffe3bd" />
    <path d="m-22-20 22-18 22 18z" fill="#e0604f" />
    <path d="M-5 0H5v-13H-5z" fill="#8a5a3c" />
    <path d="M8-17h6v6H8zM-14-17h6v6h-6z" fill="#7fd0f0" />
  </g>
);
const Sign = ({ text }) => (
  <g>
    <path d="M-2 0h4v-20h-4z" fill="#8a5a3c" />
    <rect x="-20" y="-38" width="40" height="21" rx="5" fill="#fff3d6" />
    <text
      y="-23"
      textAnchor="middle"
      fontSize="14"
      fontWeight="700"
      fontFamily="Consolas, monospace"
      fill="#6942d9"
    >
      {text}
    </text>
  </g>
);
const Letter = ({ text, fill }) => (
  <g>
    <rect x="-17" y="-34" width="34" height="34" rx="8" fill={fill} />
    <text
      y="-9"
      textAnchor="middle"
      fontSize="25"
      fontWeight="800"
      fontFamily="Georgia, serif"
      fill="#fff"
    >
      {text}
    </text>
  </g>
);
const Pen = () => (
  <g transform="rotate(28)">
    <path d="M-5-46H5v34l-5 12-5-12z" fill="#f0a63a" />
    <path d="m-5-12 5 12 5-12z" fill="#ffe3bd" />
    <path d="M-5-50H5v6H-5z" fill="#e0604f" />
  </g>
);
const Blocks = ({ rows }) => (
  <g>
    {rows.map(([x, y, w, h, fill]) => (
      <rect
        key={x + "," + y}
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={fill}
      />
    ))}
  </g>
);
const Flag = () => (
  <g>
    <path d="M-2 0h4v-52h-4z" fill="#fff3d6" />
    <path
      className="flag"
      d="M2-51c10-6 18 5 30-1v22c-12 6-20-5-30 1z"
      fill="#ff5f8f"
    />
  </g>
);
const art = {
  html: [
    <Tree />,
    <Sign text="ul" />,
    <House />,
    <Fir />,
    <Sign text="</>" />,
    <Flag />,
  ],
  text: [
    <Letter text="А" fill="#ef7d57" />,
    <Pen />,
    <Letter text="Ж" fill="#6942d9" />,
    <Fir />,
    <Letter text="Я" fill="#2aa884" />,
    <Flag />,
  ],
  layout: [
    <Blocks
      rows={[
        [-18, -30, 36, 30, "#ffb648"],
        [-11, -23, 22, 16, "#fff3d6"],
      ]}
    />,
    <Tree />,
    <Blocks
      rows={[
        [-24, -20, 14, 20, "#7fd0f0"],
        [-7, -20, 14, 20, "#6942d9"],
        [10, -20, 14, 20, "#ff5f8f"],
      ]}
    />,
    <House />,
    <Blocks
      rows={[
        [-18, -36, 16, 16, "#2aa884"],
        [2, -36, 16, 16, "#ffb648"],
        [-18, -16, 16, 16, "#ff5f8f"],
        [2, -16, 16, 16, "#7fd0f0"],
      ]}
    />,
    <Flag />,
  ],
};
// Кружки шагов в процентах, постройки стоят рядом с ними.
export const spots = [
  [20, 74],
  [45, 82],
  [72, 72],
  [57, 52],
  [29, 46],
  [55, 24],
];
const near = [
  [48, 206],
  [176, 244],
  [338, 214],
  [292, 186],
  [74, 128],
  [272, 92],
];
const line = (() => {
  const p = spots.map(([x, y]) => [x * 4, y * 3.4]);
  let d = "M" + p[0];
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]];
    const mid = (a[0] + b[0]) / 2;
    d += " C" + [mid, a[1], mid, b[1], ...b];
  }
  return d;
})();
const shape = {
  html: "M52 96C96 28 178 22 246 34s126 54 124 122-40 142-146 146S34 282 26 214 26 136 52 96Z",
  text: "M40 120C62 46 150 12 232 30s142 62 138 134-62 128-150 138S44 276 28 214s2-62 12-94Z",
  layout:
    "M60 82c60-58 130-62 204-46s108 80 104 134-44 126-132 134S52 292 30 224 24 118 60 82Z",
};
export function Land({ id, done }) {
  const part = done.filter(Boolean).length / done.length;
  return (
    <svg
      className="land"
      viewBox="0 0 400 340"
      aria-hidden="true"
      style={{ "--part": part }}
    >
      <path className="shore" d={shape[id]} transform="translate(0 16)" />
      <path className="sand" d={shape[id]} />
      <path
        className="grass"
        d={shape[id]}
        transform="translate(20 15) scale(.9)"
      />
      <path className="trail" d={line} />
      {near.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className={"thing" + (done[i] ? " done" : "")}>
            <ellipse rx="19" ry="5" fill="#0002" />
            {art[id][i]}
          </g>
        </g>
      ))}
    </svg>
  );
}
