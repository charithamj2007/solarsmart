export default function SolarIllustration() {
  return (
    <svg
      aria-labelledby="solar-illustration-title"
      className="solar-illustration"
      role="img"
      viewBox="0 0 760 590"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="solar-illustration-title">Illustration of a sunlit home with rooftop solar panels</title>
      <defs>
        <linearGradient id="sky" x1="88" x2="680" y1="48" y2="558" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4F7E9" />
          <stop offset="1" stopColor="#E1EEDB" />
        </linearGradient>
        <linearGradient id="roof" x1="212" x2="534" y1="204" y2="395" gradientUnits="userSpaceOnUse">
          <stop stopColor="#397A59" />
          <stop offset="1" stopColor="#1B5339" />
        </linearGradient>
        <linearGradient id="panel" x1="279" x2="476" y1="219" y2="336" gradientUnits="userSpaceOnUse">
          <stop stopColor="#315E62" />
          <stop offset="1" stopColor="#1E414C" />
        </linearGradient>
        <linearGradient id="wall" x1="304" x2="547" y1="329" y2="500" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFDF5" />
          <stop offset="1" stopColor="#E8ECDD" />
        </linearGradient>
        <filter id="shadow" width="1.5" height="1.6" x="-.25" y="-.2">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <rect width="760" height="590" rx="26" fill="url(#sky)" />
      <circle cx="570" cy="142" r="73" fill="#F6C968" opacity=".18" />
      <circle cx="570" cy="142" r="48" fill="#F4C460" />
      <path d="M564 73c10 9 10 18 2 28" stroke="#FFF1C7" strokeLinecap="round" strokeWidth="5" />
      <path d="M119 430c79-30 170-46 263-46 104 0 197 18 279 51v112H119V430Z" fill="#C5DCC0" />
      <path d="M90 477c97-40 207-60 328-60 105 0 194 17 269 46v127H90V477Z" fill="#A9CAA7" />
      <ellipse cx="390" cy="491" fill="#264C34" filter="url(#shadow)" opacity=".15" rx="234" ry="36" />
      <path d="m193 298 181-147 201 146-24 34-177-120-161 121-20-34Z" fill="url(#roof)" />
      <path d="M278 338h250v156H278V338Z" fill="url(#wall)" />
      <path d="m196 291 177-141 194 141" fill="none" stroke="#14432E" strokeLinecap="round" strokeLinejoin="round" strokeWidth="14" />
      <path d="m273 307 100-78 162 95H273v-17Z" fill="#235C40" />
      <g transform="matrix(.86 .5 -.82 .57 370 220)">
        <rect width="190" height="124" rx="4" fill="url(#panel)" stroke="#D3E5D2" strokeWidth="4" />
        <path d="M63 0v124M127 0v124M0 41h190M0 82h190" stroke="#89AFA8" strokeOpacity=".78" strokeWidth="2" />
        <path d="m9 10 52-4M75 10l45-4M139 10l40-4" stroke="#D7EFE2" strokeLinecap="round" strokeOpacity=".7" strokeWidth="4" />
      </g>
      <path d="M324 379h52v115h-52V379Z" fill="#D5E6D7" />
      <path d="M331 386h38v100h-38V386Z" fill="#80A18A" />
      <path d="M350 386v100" stroke="#F3F4E9" strokeWidth="3" />
      <path d="M423 378h71v63h-71v-63Z" fill="#D8E9DF" />
      <path d="M431 386h55v47h-55v-47Z" fill="#789E8E" />
      <path d="M458 386v47M431 409h55" stroke="#F2F4E9" strokeWidth="3" />
      <path d="M278 493h250" stroke="#D2DBC9" strokeWidth="8" />
      <path d="M548 473c8-32 19-44 36-49-2 23-10 38-32 51M561 490c15-27 31-35 48-36-8 20-20 32-44 40M547 483c-9-26-20-36-36-39 1 19 9 32 30 42" fill="#4A8A5E" />
      <path d="M203 426c5-25 16-37 34-39-3 20-11 34-29 44M199 450c14-21 28-29 45-27-7 17-18 27-40 31" fill="#588F5E" />
      <rect x="76" y="94" width="183" height="55" rx="16" fill="#FFFFFF" />
      <circle cx="104" cy="121" r="13" fill="#EFF6E8" />
      <path d="M100 121c4-8 8-8 12 0-4 8-8 8-12 0Z" fill="#398054" />
      <text x="127" y="118" fill="#31533A" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="700">A brighter home</text>
      <text x="127" y="135" fill="#849281" fontFamily="Arial, sans-serif" fontSize="9">begins with one small step</text>
      <path d="M623 320c8-27 19-38 37-41-3 21-12 35-33 45M629 342c14-21 28-27 44-25-7 16-18 26-40 30" fill="#73A26E" />
      <circle cx="147" cy="226" r="4" fill="#E4B04A" />
      <circle cx="624" cy="231" r="5" fill="#E4B04A" />
      <path d="M142 205v-10m0 62v-10m-21-21h-10m62 0h-10" stroke="#E4B04A" strokeLinecap="round" strokeWidth="2" />
    </svg>
  )
}
