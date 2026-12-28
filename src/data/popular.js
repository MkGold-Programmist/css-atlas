// Редакторская подборка для повседневной вёрстки. Порядок каталога сохраняется.
export const popularProperties = new Set(
  `
display position top inset bottom right left z-index visibility overflow overflow-x overflow-y opacity box-sizing width max-width min-width height min-height max-height aspect-ratio padding padding-inline margin margin-inline border border-radius outline box-shadow background background-color background-size background-image background-position background-repeat color font font-family font-size font-weight font-style line-height text-align text-decoration text-transform text-overflow text-wrap white-space word-break overflow-wrap letter-spacing flex flex-basis flex-wrap flex-direction flex-grow flex-shrink align-items justify-content place-items align-self order grid grid-template-columns grid-template-rows grid-column grid-row grid-area gap row-gap column-gap transform translate rotate transition animation filter backdrop-filter object-fit object-position cursor user-select pointer-events resize scroll-behavior scroll-snap-type accent-color appearance content container-type clip-path mask-image isolation mix-blend-mode will-change float clear list-style line-clamp -webkit-line-clamp touch-action outline-offset text-shadow background-clip transform-origin transition-duration box-decoration-break overscroll-behavior writing-mode scrollbar-width
`
    .trim()
    .split(/\s+/),
);
