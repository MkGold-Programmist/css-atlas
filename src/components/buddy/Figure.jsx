import { useEffect, useId, useRef } from "react";
import { Hat } from "./Hat.jsx";
import { bring } from "./rig.js";

const scarves = { newyear: "#2f9e73", winter: "#e8455f", autumn: "#e0a12f" };
// Под большими шапками уши-антенны не помещаются.
const covered = new Set(["newyear", "winter", "summer"]);
const Glove = ({ id, point }) => (
  <>
    <path
      d="M-9 9h18l2 8c0 5-5 7-11 7s-11-2-11-7Z"
      fill="#2b2f45"
      transform="translate(0 -1)"
    />
    <path
      d="M-10 12h20v4c-6 3-14 3-20 0Z"
      className="bot-tint"
      transform="translate(0 2)"
    />
    {point ? (
      <path
        d="M-12-1c0-7 4-10 9-10l1-13c0-7 9-7 9 0v13c5 1 6 5 5 11l-1 7c-1 5-5 6-11 6S-11 11-12 5Z"
        fill={`url(#${id}shell)`}
        stroke="#8f9bc4"
        strokeWidth="1"
      />
    ) : (
      <path
        d="M-13 1c-1-9 4-14 12-14s14 4 13 13l-1 7c-1 5-5 6-11 6S-12 12-12 7Zm-1 1c-6-3-7-10-3-12 4-1 7 3 7 8Z"
        fill={`url(#${id}shell)`}
        stroke="#8f9bc4"
        strokeWidth="1"
      />
    )}
    <path
      d={point ? "M-7-1v7M8 0v6" : "M-4-5v8M3-6v9"}
      stroke="#8f9bc4"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M-7-7c2-3 5-4 8-4"
      stroke="#fff"
      strokeWidth="2.4"
      strokeLinecap="round"
      fill="none"
    />
  </>
);
const Ear = ({ id }) => (
  <>
    <path
      d="M-15 20C-19 2-15-16-5-27c3-3 7-2 9 2C11-11 14 5 13 18Z"
      fill={`url(#${id}shell)`}
      stroke="#8f9bc4"
      strokeWidth="1.2"
    />
    <path d="M-8 15c-2-12 0-23 5-31 5 9 8 19 7 30Z" fill={`url(#${id}glow)`} />
    <path
      d="M-11 4c0-9 3-18 7-23"
      stroke="#fff"
      strokeWidth="2.4"
      strokeLinecap="round"
      fill="none"
    />
  </>
);
const Eye = ({ id }) => (
  <>
    <ellipse rx="17" ry="22" fill={`url(#${id}halo)`} />
    <rect
      x="-10"
      y="-15"
      width="20"
      height="30"
      rx="10"
      fill={`url(#${id}iris)`}
    />
    <ellipse cy="3" rx="5.4" ry="8" fill="#0a3350" opacity=".62" />
    <ellipse cx="-3.4" cy="-7" rx="4.6" ry="5.4" fill="#fff" />
    <circle cx="4.6" cy="7.5" r="2.5" fill="#fff" opacity=".92" />
  </>
);
const star =
  "m0-15 4.2 10.200L15-4 6.6 3.2 9.3 14 0 8.2-9.3 14-6.6 3.2-15-4l10.8-.8Z";
// Атлик. drive — ссылка на { tilt, boost, aim }: её на ходу меняют экскурсия, рентген и перетаскивание.
export function Figure({ look, mood = "", drive }) {
  const id = useId().replace(/\W/g, "");
  const root = useRef(),
    feel = useRef(mood);
  feel.current = mood;
  useEffect(() => bring(root.current, feel, drive), []);
  const scarf = scarves[look];
  const pointing = mood === "point";
  return (
    <svg
      ref={root}
      className={"figure robot " + mood}
      viewBox="0 0 200 224"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + "head"} cx=".36" cy=".2" r=".95">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".46" stopColor="#eef1fc" />
          <stop offset=".8" stopColor="#bcc5e4" />
          <stop offset="1" stopColor="#8d98c3" />
        </radialGradient>
        <linearGradient id={id + "shell"} x1="0" y1="0" x2=".5" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".55" stopColor="#e2e7f7" />
          <stop offset="1" stopColor="#a5b0d5" />
        </linearGradient>
        <linearGradient id={id + "glass"} x1=".2" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="#2b3560" />
          <stop offset=".45" stopColor="#121833" />
          <stop offset="1" stopColor="#070a1a" />
        </linearGradient>
        <linearGradient id={id + "iris"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="bot-eye-1" />
          <stop offset=".55" className="bot-eye-2" />
          <stop offset="1" stopColor="#e9fffb" />
        </linearGradient>
        <radialGradient id={id + "halo"}>
          <stop offset=".35" className="bot-eye-2" stopOpacity=".55" />
          <stop offset="1" className="bot-eye-2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "glow"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="bot-stop-1" />
          <stop offset="1" className="bot-stop-2" />
        </linearGradient>
        <radialGradient id={id + "core"}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".4" className="bot-eye-2" />
          <stop offset="1" className="bot-stop-2" />
        </radialGradient>
        <linearGradient id={id + "jet"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".3" className="bot-eye-2" stopOpacity=".9" />
          <stop offset="1" className="bot-eye-2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "shine"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse className="shade" cx="100" cy="217" rx="34" ry="5" />
      <g data-part="whole">
        <g data-part="jet">
          <path
            d="M84 184h32c0 14-8 22-16 30-8-8-16-16-16-30Z"
            fill={`url(#${id}jet)`}
          />
          <path
            d="M92 184h16c0 8-4 13-8 18-4-5-8-10-8-18Z"
            fill="#fff"
            opacity=".85"
          />
        </g>
        <g data-part="body">
          <path d="M86 176h28l-4 12H90Z" fill="#2b2f45" />
          <path
            d="M62 140c0-16 16-22 38-22s38 6 38 22c0 26-14 44-38 44s-38-18-38-44Z"
            fill={`url(#${id}head)`}
            stroke="#7f8ab4"
            strokeWidth="1.2"
          />
          <path
            d="M66 156c16 10 52 10 68 0-4 17-15 28-34 28s-30-11-34-28Z"
            className="bot-tint"
          />
          <path
            d="M66 156c16 10 52 10 68 0l-1 4c-17 9-49 9-66 0Z"
            fill="#fff"
            opacity=".35"
          />
          <ellipse cx="100" cy="122" rx="25" ry="8" fill="#23273c" />
          <circle cx="100" cy="146" r="13.5" fill="#1a1f38" />
          <circle
            className="heart"
            cx="100"
            cy="146"
            r="10"
            fill={`url(#${id}core)`}
          />
          <path
            d="m96 141-4.5 5 4.5 5m8-10 4.5 5-4.5 5"
            stroke="#15193a"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M70 134c4-6 10-9 18-10"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="61" cy="138" r="8" fill="#2b2f45" />
          <circle cx="139" cy="138" r="8" fill="#2b2f45" />
          <circle cx="61" cy="138" r="4" className="bot-tint" />
          <circle cx="139" cy="138" r="4" className="bot-tint" />
          {scarf && (
            <g transform="translate(28 16.4) scale(1.2)">
              <path
                d="M36 86c14 8 34 8 48 0l2 9c-15 9-37 9-52 0Z"
                fill={scarf}
              />
              <path d="m72 94 11 3-5 22-11-3Z" fill={scarf} />
              <path
                d="m68 111 10 3M36 89c14 8 34 8 48 0"
                stroke="#fff7"
                strokeWidth="2.2"
                fill="none"
              />
            </g>
          )}
        </g>
        <g data-part="head">
          {!covered.has(look) && (
            <>
              <g transform="translate(54 34) rotate(-22)">
                <g data-part="earL">
                  <Ear id={id} />
                </g>
              </g>
              <g transform="translate(146 34) rotate(22) scale(-1 1)">
                <g data-part="earR">
                  <Ear id={id} />
                </g>
              </g>
            </>
          )}
          <g data-part="podL">
            <rect x="24" y="56" width="18" height="42" rx="9" fill="#2b2f45" />
            <rect
              x="21"
              y="62"
              width="11"
              height="30"
              rx="5.5"
              fill={`url(#${id}glow)`}
            />
          </g>
          <g data-part="podR">
            <rect x="158" y="56" width="18" height="42" rx="9" fill="#2b2f45" />
            <rect
              x="168"
              y="62"
              width="11"
              height="30"
              rx="5.5"
              fill={`url(#${id}glow)`}
            />
          </g>
          <path
            d="M36 76c0-34 26-52 64-52s64 18 64 52-24 50-64 50-64-16-64-50Z"
            fill={`url(#${id}head)`}
            stroke="#7f8ab4"
            strokeWidth="1.4"
          />
          <path
            d="M100 24c-5 5-7 10-7 17h14c0-7-2-12-7-17Z"
            className="bot-tint"
          />
          <path
            d="M50 54c8-14 22-21 40-23"
            stroke="#fff"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            opacity=".95"
          />
          <path
            d="M44 96c8 16 28 24 56 24s48-8 56-24"
            stroke="#fff"
            strokeWidth="1.6"
            fill="none"
            opacity=".6"
          />
          <g data-part="face">
            <path
              d="M48 78c0-22 18-32 52-32s52 10 52 32-16 34-52 34-52-12-52-34Z"
              fill="#5d6890"
            />
            <path
              d="M51 78c0-20 17-29 49-29s49 9 49 29-15 31-49 31-49-11-49-31Z"
              fill={`url(#${id}glass)`}
            />
            <g data-part="eyes">
              <g data-part="lids">
                <g className="e-open">
                  <g transform="translate(77 77)">
                    <Eye id={id} />
                  </g>
                  <g transform="translate(123 77)">
                    <Eye id={id} />
                  </g>
                </g>
                <path
                  className="e-happy"
                  d="M66 82c4-13 18-13 22 0m24 0c4-13 18-13 22 0"
                />
                <path
                  className="e-sleep"
                  d="M67 80c5 5 15 5 20 0m26 0c5 5 15 5 20 0"
                />
                <g className="e-wow">
                  <path d={star} transform="translate(77 78)" />
                  <path d={star} transform="translate(123 78)" />
                </g>
              </g>
              <path className="mouth" d="M93 97c4 4 10 4 14 0" />
              <path className="mouth-open" d="M92 95h16c0 11-16 11-16 0Z" />
              <g className="dots">
                <circle cx="91" cy="98" r="2.6" />
                <circle cx="100" cy="98" r="2.6" />
                <circle cx="109" cy="98" r="2.6" />
              </g>
              <path className="blush" d="m60 95 3-5m3 6 3-5m62 4 3-5m3 6 3-5" />
            </g>
            <path
              d="M57 70c4-10 16-16 34-17-12 6-22 16-26 32-6-3-9-8-8-15Z"
              fill={`url(#${id}shine)`}
            />
            <path
              d="M128 104c10-3 16-9 18-17"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity=".35"
            />
          </g>
          <g
            transform={`translate(-5 ${look === "autumn" ? -20 : -33}) scale(1.75)`}
          >
            <Hat look={look} />
          </g>
        </g>
        <g data-part="handL">
          <g transform="scale(-1 1)">
            <Glove id={id} />
          </g>
        </g>
        <g data-part="handR">
          <Glove id={id} point={pointing} />
        </g>
        <g className="sparks">
          <path d="m22 30 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
          <path d="m176 18 2.4 6.4 6.4 2.4-6.4 2.4-2.4 6.4-2.4-6.4-6.4-2.4 6.4-2.400Z" />
          <path d="m186 120 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        </g>
      </g>
      <g className="zzz">
        <text x="150" y="34">
          z
        </text>
        <text x="166" y="18">
          z
        </text>
      </g>
    </svg>
  );
}
