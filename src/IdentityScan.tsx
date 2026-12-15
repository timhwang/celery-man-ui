import { useId, type SVGProps } from 'react'

// Coordinates are relative to the center line of the portrait.
const silhouette = `
  M0 4 C42 4 70 32 68 73 L65 92
  C75 84 72 107 68 115 Q66 127 60 125
  L55 141 Q52 150 40 162 Q36 168 39 181 L44 195 Q47 201 58 208
  H-58 Q-47 201 -44 195 L-39 181 Q-36 168 -40 162 Q-52 150 -55 141
  L-60 125 Q-66 127 -68 115 C-72 107 -75 84 -65 92
  L-68 73 C-70 32 -42 4 0 4 Z`

// Mirror a single half of the mesh. The lines wrap the brow, nose and chin,
// then tighten into parallel scan lines where the neck meets the crop.
const mesh = `
  M0 12 Q38 12 60 27
  M0 24 Q48 24 68 39
  M0 38 Q51 38 70 50
  M0 53 Q52 53 72 62
  M0 69 C25 69 40 66 74 74
  M0 84 Q21 80 36 82 T74 89
  M0 98 C12 98 17 101 27 101 S56 96 76 101
  M0 115 Q11 115 19 114 T44 113 L74 111
  M0 132 C13 132 12 126 24 126 Q45 126 71 121
  M0 143 Q17 140 28 139 T62 133
  M0 155 Q27 155 58 144
  M0 167 Q22 167 48 155
  M0 177 Q16 177 40 166
  M0 185 Q22 184 43 176
  M0 192 Q24 191 46 185
  M0 199 Q30 198 51 194
  M0 205 L59 203
  M9 0 Q16 38 15 68 C15 88 8 109 12 127 Q15 141 14 154 L12 179 L14 208
  M18 0 Q33 35 30 70 C28 92 32 105 30 124 Q27 155 23 176 L27 208
  M29 3 Q46 30 44 75 L44 109 Q44 141 34 168 L40 208
  M40 8 Q57 30 56 75 Q57 111 49 142 L41 160 M39 179 L52 208
  M53 17 Q69 49 64 88 Q61 119 57 135
  M68 90 L66 127`

export function IdentityScan(props: SVGProps<SVGSVGElement>) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 208"
      width="100%"
      aria-hidden={props['aria-label'] || props['aria-labelledby'] ? undefined : true}
      {...props}
      style={{ display: 'block', ...props.style }}
    >
      <defs>
        <radialGradient id={`${id}-sky`} cx=".21" cy=".88" r=".72" gradientTransform="translate(0 -.44) scale(1 1.5)">
          <stop stopColor="#fffa68" />
          <stop offset=".48" stopColor="#ffef43" />
          <stop offset=".84" stopColor="#ffbc32" />
          <stop offset="1" stopColor="#ffa035" />
        </radialGradient>
        <radialGradient id={`${id}-haze`} cx=".075" cy=".04" r=".31">
          <stop stopColor="#ff9229" stopOpacity=".92" />
          <stop offset="1" stopColor="#ff9932" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-head`} x2="0" y2="1">
          <stop stopColor="#030c18" />
          <stop offset=".42" stopColor="#001432" />
          <stop offset=".78" stopColor="#1642b1" />
          <stop offset="1" stopColor="#2686e0" />
        </linearGradient>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#6bffff" stopOpacity=".75" />
          <stop offset=".48" stopColor="#19a9f8" stopOpacity=".43" />
          <stop offset="1" stopColor="#046fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#01042f" stopOpacity=".8" />
          <stop offset="1" stopColor="#000620" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}><path d={silhouette} /></clipPath>
        <g id={`${id}-side`}>
          <ellipse cx="28" cy="98" rx="25" ry="14" fill={paint('shadow')} />
          <ellipse cx="42" cy="119" rx="28" ry="27" fill={paint('light')} opacity=".34" />
          <ellipse cx="66" cy="100" rx="10" ry="80" fill={paint('light')} />
        </g>
        <path id={`${id}-mesh`} d={mesh} />
        <g id={`${id}-grid`} fill="none">
          <path d="M0 0V208" />
          <use href={`#${id}-mesh`} />
          <use href={`#${id}-mesh`} transform="scale(-1 1)" />
        </g>
      </defs>
      <rect width="520" height="208" fill={paint('sky')} />
      <rect width="520" height="208" fill={paint('haze')} />
      <g transform="translate(260)">
        <g clipPath={paint('clip')}>
          <rect x="-76" width="152" height="208" fill={paint('head')} />
          <ellipse cx="-43" cy="51" rx="62" ry="85" fill={paint('light')} opacity=".73" />
          <ellipse cy="126" rx="13" ry="37" fill={paint('light')} opacity=".58" />
          <ellipse cy="149" rx="24" ry="8" fill={paint('shadow')} opacity=".56" />
          <ellipse cy="180" rx="50" ry="24" fill={paint('shadow')} />
          <use href={`#${id}-side`} />
          <use href={`#${id}-side`} transform="scale(-1 1)" />
          <use href={`#${id}-grid`} stroke="#18dfff" strokeWidth="4" opacity=".17" />
          <use href={`#${id}-grid`} stroke="#82ecff" strokeWidth="1.25" opacity=".84" />
          <g fill="#edffff">
            <circle cx="-44" cy="54" r="2" />
            <circle cx="30" cy="25" r="1.7" />
            <circle cx="-15" cy="69" r="1.45" />
            <circle cx="0" cy="132" r="1.6" />
          </g>
        </g>
        <path d={silhouette} fill="none" stroke="#09295b" strokeWidth=".9" />
      </g>
    </svg>
  )
}
