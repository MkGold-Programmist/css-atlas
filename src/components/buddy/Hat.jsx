// Наряды по сезону. Рисунок сделан для маленькой головы, поэтому Figure его увеличивает.
export function Hat({ look }) {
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
