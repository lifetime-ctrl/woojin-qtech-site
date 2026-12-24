const WJ_D = "M8 8H21L26 38L33 8H43L49 38L55 8H68L57 57H45L38 28L31 57H19ZM90 8H104V39Q104 57 84 57H71L73 45H82Q90 45 90 37Z";

export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size * 1.82} height={size} viewBox="0 0 120 66" role="img" aria-label="우진큐앤텍 로고">
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f4f6" />
          <stop offset="1" stopColor="#9aa1a9" />
        </linearGradient>
        <linearGradient id="lg-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3cc2ff" />
          <stop offset="1" stopColor="#1463d9" />
        </linearGradient>
        <clipPath id="lg-u"><path d="M0 0H120V31C74 29 34 37 0 60Z" /></clipPath>
        <clipPath id="lg-d"><path d="M0 60C34 37 74 29 120 31V66H0Z" /></clipPath>
      </defs>
      <g clipPath="url(#lg-u)"><path transform="translate(9 0) skewX(-13)" d={WJ_D} fill="url(#lg-a)" /></g>
      <g clipPath="url(#lg-d)"><path transform="translate(9 0) skewX(-13)" d={WJ_D} fill="url(#lg-b)" /></g>
      <path d="M3 65C38 43 76 35 119 35" fill="none" stroke="url(#lg-b)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
