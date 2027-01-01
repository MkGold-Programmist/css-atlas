// Атлик. Рисунок из простых фигур: части двигает CSS, см. atlas5.css.
function Hat({ look }) {
  if (look === "newyear")
    return (
      <g className="hat">
        <path
          d="M28 36C32 8 62 2 88 14c10 5 14 14 13 22-8-8-14-9-20-7 4 4 6 7 7 9Z"
          fill="#e8455f"
        />
        <path d="M81 29c8-3 15-1 20 7-3-3-8-5-13-5Z" fill="#bd2c46" />
        <circle cx="101" cy="39" r="7" fill="#fff" />
        <rect x="23" y="32" width="70" height="13" rx="6.5" fill="#fff" />
      </g>
    );
  if (look === "navruz")
    return (
      <g className="hat">
        <path d="M32 36 37 15c13-6 32-6 45 0l5 21Z" fill="#17443f" />
        <path
          d="M36 21c14-6 33-6 47 0"
          stroke="#f3c65b"
          strokeWidth="2.4"
          fill="none"
        />
        <path d="M29 33h61v8H29z" fill="#f3c65b" />
        <path
          d="m33 37 4-3 4 3-4 3Zm12 0 4-3 4 3-4 3Zm12 0 4-3 4 3-4 3Zm12 0 4-3 4 3-4 3Zm11 0 4-3 4 3-4 3Z"
          fill="#c2334d"
        />
        <path
          d="M46 28c2-6 7-6 8 0-3 2-5 2-8 0Zm18 0c2-6 7-6 8 0-3 2-5 2-8 0Z"
          fill="#fff"
        />
      </g>
    );
  if (look === "winter")
    return (
      <g className="hat">
        <path d="M28 38C28 12 44 7 60 7s32 5 32 31Z" fill="#3f8fd8" />
        <path
          d="M36 22c15-5 33-5 48 0"
          stroke="#d9efff"
          strokeWidth="4"
          fill="none"
          strokeDasharray="5 4"
        />
        <rect x="24" y="32" width="72" height="13" rx="6.5" fill="#d9efff" />
        <circle cx="60" cy="6" r="8" fill="#fff" />
      </g>
    );
  if (look === "spring")
    return (
      <g className="hat">
        <path
          d="M29 36c12-12 50-12 62 0"
          stroke="#5da65a"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        {[32, 46, 60, 74, 88].map((x, i) => (
          <g key={x} transform={`translate(${x} ${[35, 28, 26, 28, 35][i]})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                rx="3.4"
                ry="5"
                cy="-4.4"
                transform={`rotate(${a})`}
                fill={i % 2 ? "#fff" : "#ff9ecb"}
              />
            ))}
            <circle r="2.7" fill="#ffcf5c" />
          </g>
        ))}
      </g>
    );
  if (look === "summer")
    return (
      <g className="hat">
        <ellipse cx="60" cy="33" rx="49" ry="9" fill="#e9bf62" />
        <path d="M37 32c0-19 9-25 23-25s23 6 23 25Z" fill="#f5d27d" />
        <path d="M37 25c14 5 32 5 46 0v7c-14 5-32 5-46 0Z" fill="#e5526f" />
      </g>
    );
  return (
    <g className="hat">
      <path
        d="M26 36C22 16 48 7 68 10c20 3 31 13 26 25-16-7-44-8-68 1Z"
        fill="#c75a2e"
      />
      <path
        d="M64 11c1-4 3-6 6-7"
        stroke="#8f3b19"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M33 27c-9-5-8-15-5-19 7 2 12 10 5 19Z" fill="#f2a23c" />
    </g>
  );
}
const scarves = { newyear: "#2f9e73", winter: "#e8455f", autumn: "#e0a12f" };
export function Figure({ look, mood }) {
  const scarf = scarves[look];
  return (
    <svg className={"figure " + mood} viewBox="0 0 120 158" aria-hidden="true">
      <ellipse className="shade" cx="60" cy="151" rx="30" ry="5" fill="#0004" />
      <g className="whole">
        <path
          d="M49 125v20M71 125v20"
          stroke="#3b3470"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M41 149c0-6 14-6 14 0Zm24 0c0-6 14-6 14 0Z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <g className="arm left">
          <path
            d="M38 97C28 103 25 111 25 119"
            stroke="#6b45d8"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="25" cy="123" r="6.5" fill="#f4c49c" />
        </g>
        <path
          d="M36 103c0-12 10-18 24-18s24 6 24 18l3 25c0 5-4 7-8 7H41c-4 0-8-2-8-7Z"
          fill="#8257f0"
        />
        <path
          d="M36 122c14 5 34 5 48 0l1 8c0 3-3 5-6 5H41c-3 0-6-2-6-5Z"
          fill="#6b45d8"
        />
        <path
          d="m52 104-7 6 7 6m16-12 7 6-7 6m-5-14-6 16"
          stroke="#fff"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g className="arm right">
          <path
            d="M82 97c10 6 13 14 13 22"
            stroke="#6b45d8"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="95" cy="123" r="6.5" fill="#f4c49c" />
        </g>
        <g className="head">
          <path
            d="M26 56c-4-27 12-40 34-40s38 13 34 40c-1 9-3 15-6 18H32c-3-3-5-9-6-18Z"
            fill="#3a2440"
          />
          <circle cx="27" cy="61" r="6.5" fill="#eeb58b" />
          <circle cx="93" cy="61" r="6.5" fill="#eeb58b" />
          <path
            d="M29 54c0-18 13-25 31-25s31 7 31 25c0 22-13 34-31 34S29 76 29 54Z"
            fill="#fbd3b0"
          />
          <path
            d="M28 52c2-17 14-25 34-25 19 0 28 10 30 24-9-1-17-5-21-12-8 9-25 13-43 13Z"
            fill="#3a2440"
          />
          <g className="eyes">
            <ellipse cx="47" cy="60" rx="7" ry="8.4" fill="#fff" />
            <ellipse cx="73" cy="60" rx="7" ry="8.4" fill="#fff" />
            <g className="look">
              <circle cx="48" cy="61" r="4.6" fill="#2a1b3d" />
              <circle cx="72" cy="61" r="4.6" fill="#2a1b3d" />
              <circle cx="49.6" cy="59.2" r="1.6" fill="#fff" />
              <circle cx="73.6" cy="59.2" r="1.6" fill="#fff" />
            </g>
          </g>
          <path
            className="shut"
            d="M41 61c3 4 9 4 12 0m14 0c3 4 9 4 12 0"
            stroke="#2a1b3d"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="38" cy="71" r="5" fill="#ff8f8f66" />
          <circle cx="82" cy="71" r="5" fill="#ff8f8f66" />
          <path
            className="smile"
            d="M53 73c4 5 10 5 14 0"
            stroke="#a24a4a"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            className="laugh"
            d="M50 71h20c0 13-20 13-20 0Z"
            fill="#8c2f3f"
          />
          <ellipse
            className="oh"
            cx="60"
            cy="75"
            rx="4.5"
            ry="5.5"
            fill="#8c2f3f"
          />
          <Hat look={look} />
        </g>
        {scarf && (
          <g className="scarf">
            <path d="M39 88c12 7 30 7 42 0l2 8c-13 8-33 8-46 0Z" fill={scarf} />
            <path d="m70 96 9 3-4 19-9-3Z" fill={scarf} />
            <path d="m67 111 9 3" stroke="#fff9" strokeWidth="2.5" />
          </g>
        )}
      </g>
      <text
        className="zzz"
        x="92"
        y="30"
        fill="currentColor"
        fontSize="17"
        fontWeight="700"
      >
        z
      </text>
    </svg>
  );
}
