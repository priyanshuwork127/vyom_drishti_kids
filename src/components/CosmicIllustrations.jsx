export function CosmicEyeLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="vyomEyeRim" x1="8" y1="30" x2="88" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#fb7185" />
        </linearGradient>
        <radialGradient id="vyomIris" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </radialGradient>
        <linearGradient id="vyomRocketBody" x1="65" y1="12" x2="84" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>

      {/* Tilted orbital ring */}
      <ellipse
        cx="46"
        cy="50"
        rx="38"
        ry="15"
        transform="rotate(-18 46 50)"
        stroke="#facc15"
        strokeWidth="3"
        strokeOpacity="0.85"
      />

      {/* Eye outer glow */}
      <path
        d="M12 50C22 31 35 24 48 24C61 24 74 31 84 50C74 69 61 76 48 76C35 76 22 69 12 50Z"
        fill="#0f1742"
        stroke="url(#vyomEyeRim)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />

      {/* Sclera shine */}
      <ellipse cx="48" cy="50" rx="22" ry="18" fill="#1e296b" />

      {/* Iris */}
      <circle cx="48" cy="50" r="16" fill="url(#vyomIris)" />
      {/* Pupil */}
      <circle cx="48" cy="50" r="7.5" fill="#090d2b" />
      {/* Eye catchlights */}
      <circle cx="53.5" cy="44.5" r="3.4" fill="#ffffff" />
      <circle cx="42.5" cy="55" r="1.7" fill="#a5f3fc" />

      {/* Tiny rocket zooming top-right */}
      <g transform="translate(64, 10) rotate(36)">
        <path d="M9 20L12 28L15 20Z" fill="#facc15" />
        <path d="M12 2C16 7 17 14 16 20H8C7 14 8 7 12 2Z" fill="url(#vyomRocketBody)" />
        <path d="M12 2C14.2 4.8 15.2 7.5 15.6 10H8.4C8.8 7.5 9.8 4.8 12 2Z" fill="#fb7185" />
        <circle cx="12" cy="13.5" r="2.2" fill="#38bdf8" />
        <path d="M8 16L4 21L8.5 20Z" fill="#fb7185" />
        <path d="M16 16L20 21L15.5 20Z" fill="#fb7185" />
      </g>

      {/* Star sparkles */}
      <path d="M18 24L20 29L25 31L20 33L18 38L16 33L11 31L16 29Z" fill="#facc15" />
      <circle cx="77" cy="68" r="2.5" fill="#67e8f9" />
    </svg>
  );
}

export function AvatarIllustration({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#1e296d" stroke="#22d3ee" strokeWidth="3" />
      {/* Helmet frame */}
      <circle cx="32" cy="33" r="21" fill="#e0f2fe" />
      <circle cx="32" cy="33" r="16.5" fill="#172554" />
      {/* Face */}
      <circle cx="32" cy="35" r="12.5" fill="#fed7aa" />
      {/* Fluffy hair */}
      <path
        d="M20 31C20 23.5 26 20 33 20C39.5 20 44 24 44 30.5C40.5 27.5 36.5 27 32 28C27.5 29 23.5 28.5 20 31Z"
        fill="#582c1d"
      />
      {/* Eyes */}
      <circle cx="27.5" cy="35.5" r="2.1" fill="#1e1b4b" />
      <circle cx="36.5" cy="35.5" r="2.1" fill="#1e1b4b" />
      <circle cx="28.2" cy="34.8" r="0.7" fill="#ffffff" />
      <circle cx="37.2" cy="34.8" r="0.7" fill="#ffffff" />
      {/* Cheeks & smile */}
      <circle cx="24" cy="38.5" r="2" fill="#fda4af" fillOpacity="0.65" />
      <circle cx="40" cy="38.5" r="2" fill="#fda4af" fillOpacity="0.65" />
      <path d="M28.5 40.5C30.2 42.5 33.8 42.5 35.5 40.5" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HeroSpaceScene() {
  return (
    <svg
      viewBox="0 0 560 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="hero-illustration-svg"
      role="img"
      aria-label="Friendly young astronaut waving near Earth, Saturn, the Moon, and a colorful rocket"
    >
      <defs>
        <radialGradient id="heroGlow" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#22d3ee" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#070b24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="earthOcean" cx="45%" cy="20%" r="80%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
        <linearGradient id="saturnBody" x1="395" y1="68" x2="495" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="coralPlanet" x1="40" y1="54" x2="118" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="60%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="suitWhite" x1="175" y1="220" x2="290" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id="helmetGlass" x1="160" y1="90" x2="290" y2="235" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* Soft cosmic aura */}
      <circle cx="290" cy="215" r="205" fill="url(#heroGlow)" />

      {/* Decorative twinkle stars */}
      <path d="M135 55L139 65L149 69L139 73L135 83L131 73L121 69L131 65Z" fill="#facc15" />
      <path d="M356 42L359 49L366 52L359 55L356 62L353 55L346 52L353 49Z" fill="#67e8f9" />
      <path d="M510 212L513 219L520 222L513 225L510 232L507 225L500 222L507 219Z" fill="#facc15" />
      <circle cx="326" cy="96" r="3.5" fill="#fde047" />
      <circle cx="62" cy="210" r="3" fill="#67e8f9" />
      <circle cx="384" cy="186" r="3" fill="#fda4af" />
      <circle cx="152" cy="146" r="2.5" fill="#ffffff" />

      {/* Coral-Purple Planet top left */}
      <g>
        <circle cx="76" cy="92" r="38" fill="url(#coralPlanet)" />
        <path
          d="M42 84C58 92 92 92 110 82"
          stroke="#fde68a"
          strokeOpacity="0.45"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M45 104C64 111 88 110 105 103"
          stroke="#c084fc"
          strokeOpacity="0.55"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* Saturn ringed planet top right */}
      <g>
        <ellipse
          cx="444"
          cy="112"
          rx="74"
          ry="20"
          transform="rotate(-18 444 112)"
          stroke="#fde68a"
          strokeWidth="7"
          strokeOpacity="0.4"
        />
        <circle cx="444" cy="112" r="42" fill="url(#saturnBody)" />
        <path d="M406 102C426 111 462 111 482 100" stroke="#fef08a" strokeOpacity="0.5" strokeWidth="5" />
        <path d="M408 122C428 130 462 128 480 120" stroke="#c2410c" strokeOpacity="0.35" strokeWidth="5" />
        {/* Front ring arc */}
        <path
          d="M374 134C400 144 468 124 514 90"
          stroke="#fef08a"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M378 137C406 146 470 127 512 94"
          stroke="#38bdf8"
          strokeOpacity="0.65"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>

      {/* Cratered Moon mid-right */}
      <g>
        <circle cx="496" cy="204" r="24" fill="#cbd5e1" />
        <circle cx="488" cy="197" r="5" fill="#94a3b8" fillOpacity="0.6" />
        <circle cx="504" cy="211" r="6.5" fill="#94a3b8" fillOpacity="0.55" />
        <circle cx="503" cy="193" r="3" fill="#94a3b8" fillOpacity="0.55" />
      </g>

      {/* Curved glowing Earth horizon at bottom */}
      <g>
        <path
          d="M24 415C130 330 430 330 536 415V440H24V415Z"
          fill="url(#earthOcean)"
        />
        {/* Atmosphere glow */}
        <path
          d="M24 415C130 330 430 330 536 415"
          stroke="#67e8f9"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Continents */}
        <path
          d="M265 362C285 352 320 356 332 372C342 385 322 404 298 402C276 400 255 384 265 362Z"
          fill="#4ade80"
          fillOpacity="0.88"
        />
        <path
          d="M378 368C398 362 428 370 436 388C440 398 424 412 402 410C382 408 368 386 378 368Z"
          fill="#22c55e"
          fillOpacity="0.85"
        />
        {/* Fluffy clouds */}
        <ellipse cx="322" cy="368" rx="22" ry="6" fill="#ffffff" fillOpacity="0.7" />
        <ellipse cx="425" cy="390" rx="26" ry="7" fill="#ffffff" fillOpacity="0.65" />
      </g>

      {/* Moon rock ledge on bottom left */}
      <g>
        <path
          d="M40 440C52 380 120 348 212 365C268 375 305 402 325 440H40Z"
          fill="#64748b"
        />
        <path
          d="M58 432C78 386 135 362 210 374C255 381 285 403 305 432"
          fill="#94a3b8"
          fillOpacity="0.45"
        />
        <ellipse cx="118" cy="404" rx="18" ry="8" fill="#475569" />
        <ellipse cx="242" cy="412" rx="14" ry="6" fill="#475569" />
      </g>

      {/* Cute Soaring Rocket on the right */}
      <g transform="translate(388, 224) rotate(28)">
        {/* Flame */}
        <path d="M24 88C20 105 26 118 32 126C38 118 44 105 40 88Z" fill="#fb923c" />
        <path d="M27 88C25 100 28 109 32 114C36 109 39 100 37 88Z" fill="#fde047" />
        {/* Fins */}
        <path d="M18 58L4 84L20 78Z" fill="#fb7185" />
        <path d="M46 58L60 84L44 78Z" fill="#fb7185" />
        {/* Body */}
        <path d="M32 6C48 22 52 54 46 84H18C12 54 16 22 32 6Z" fill="#f8fafc" />
        <path d="M32 6C41 15 46 26 48 36H16C18 26 23 15 32 6Z" fill="#fb7185" />
        {/* Window */}
        <circle cx="32" cy="48" r="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="3.5" />
        <circle cx="32" cy="48" r="7" fill="#67e8f9" />
        <circle cx="29.5" cy="45.5" r="2.2" fill="#ffffff" />
      </g>

      {/* Friendly Kid Astronaut */}
      <g>
        {/* Jetpack */}
        <rect x="136" y="226" width="38" height="72" rx="16" fill="#64748b" />
        <rect x="142" y="234" width="24" height="52" rx="10" fill="#94a3b8" />

        {/* Left Arm */}
        <path
          d="M174 242C146 250 138 278 152 294C160 302 174 294 178 282"
          stroke="url(#suitWhite)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <circle cx="155" cy="291" r="11" fill="#38bdf8" />

        {/* Waving Right Arm */}
        <path
          d="M276 244C304 236 322 214 330 192"
          stroke="url(#suitWhite)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        {/* Waving glove */}
        <circle cx="332" cy="186" r="12.5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="3" />

        {/* Legs & Boots */}
        <path d="M202 316L194 366" stroke="url(#suitWhite)" strokeWidth="26" strokeLinecap="round" />
        <path d="M250 316L258 366" stroke="url(#suitWhite)" strokeWidth="26" strokeLinecap="round" />
        <rect x="172" y="358" width="42" height="22" rx="11" fill="#3b82f6" />
        <rect x="242" y="358" width="42" height="22" rx="11" fill="#3b82f6" />

        {/* Torso */}
        <rect x="174" y="222" width="104" height="104" rx="34" fill="url(#suitWhite)" />
        {/* Blue collar & belt */}
        <rect x="188" y="224" width="76" height="14" rx="7" fill="#38bdf8" />
        <rect x="174" y="286" width="104" height="14" rx="7" fill="#3b82f6" />
        <rect x="214" y="284" width="24" height="18" rx="6" fill="#facc15" />

        {/* Cosmic Eye Chest Patch */}
        <rect x="204" y="244" width="44" height="32" rx="10" fill="#172554" stroke="#38bdf8" strokeWidth="2.5" />
        <path d="M211 260C217 251 235 251 241 260C235 269 217 269 211 260Z" fill="#e0f2fe" />
        <circle cx="226" cy="260" r="6" fill="#0284c7" />
        <circle cx="226" cy="260" r="2.6" fill="#0f172a" />

        {/* Helmet */}
        <circle cx="226" cy="162" r="70" fill="url(#helmetGlass)" stroke="#7dd3fc" strokeWidth="4" />
        {/* Inner dark visor */}
        <circle cx="226" cy="165" r="54" fill="#172554" />
        {/* Kid face */}
        <circle cx="226" cy="171" r="42" fill="#fed7aa" />
        {/* Hair */}
        <path
          d="M184 162C184 134 205 120 228 120C250 120 268 136 268 160C256 146 240 144 224 148C209 151 196 149 184 162Z"
          fill="#5c2d1c"
        />
        <path d="M214 126C222 114 238 115 244 128" fill="#5c2d1c" />
        {/* Friendly Eyes */}
        <circle cx="209" cy="171" r="6.8" fill="#1e1b4b" />
        <circle cx="243" cy="171" r="6.8" fill="#1e1b4b" />
        <circle cx="211.5" cy="168.5" r="2.4" fill="#ffffff" />
        <circle cx="245.5" cy="168.5" r="2.4" fill="#ffffff" />
        {/* Rosy cheeks */}
        <ellipse cx="196" cy="182" rx="6.5" ry="4" fill="#fb7185" fillOpacity="0.48" />
        <ellipse cx="256" cy="182" rx="6.5" ry="4" fill="#fb7185" fillOpacity="0.48" />
        {/* Happy smile */}
        <path d="M212 186C218 197 234 197 240 186Z" fill="#9f1239" />
        <path d="M216 191C222 195 230 195 236 191" stroke="#fda4af" strokeWidth="3" strokeLinecap="round" />

        {/* Helmet glass shine */}
        <path
          d="M174 132C184 110 206 100 228 100"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function LabIllustration({ type, size = 84 }) {
  if (type === 'planet') {
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="labPlanetBody" x1="22" y1="22" x2="74" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <ellipse
          cx="48"
          cy="48"
          rx="40"
          ry="13"
          transform="rotate(-22 48 48)"
          stroke="#fde68a"
          strokeOpacity="0.45"
          strokeWidth="6"
        />
        <circle cx="48" cy="48" r="24" fill="url(#labPlanetBody)" />
        <path d="M27 42C38 48 58 48 69 41" stroke="#fef08a" strokeOpacity="0.55" strokeWidth="4" />
        <path d="M28 54C39 59 58 58 68 53" stroke="#9a3412" strokeOpacity="0.3" strokeWidth="4" />
        <path d="M11 63C28 69 65 55 85 33" stroke="#fef08a" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="77" cy="24" r="4" fill="#67e8f9" />
      </svg>
    );
  }

  if (type === 'satellite') {
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <g transform="rotate(-28 48 48)">
          {/* Solar wings */}
          <rect x="6" y="34" width="24" height="28" rx="4" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
          <line x1="14" y1="34" x2="14" y2="62" stroke="#0369a1" strokeWidth="1.8" />
          <line x1="22" y1="34" x2="22" y2="62" stroke="#0369a1" strokeWidth="1.8" />
          <line x1="6" y1="48" x2="30" y2="48" stroke="#0369a1" strokeWidth="1.8" />

          <rect x="66" y="34" width="24" height="28" rx="4" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
          <line x1="74" y1="34" x2="74" y2="62" stroke="#0369a1" strokeWidth="1.8" />
          <line x1="82" y1="34" x2="82" y2="62" stroke="#0369a1" strokeWidth="1.8" />
          <line x1="66" y1="48" x2="90" y2="48" stroke="#0369a1" strokeWidth="1.8" />

          {/* Connectors */}
          <rect x="30" y="45" width="8" height="6" fill="#cbd5e1" />
          <rect x="58" y="45" width="8" height="6" fill="#cbd5e1" />

          {/* Core body */}
          <rect x="37" y="32" width="22" height="32" rx="7" fill="#c084fc" stroke="#f8fafc" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="5" fill="#facc15" />

          {/* Dish */}
          <path d="M40 66C44 74 52 74 56 66Z" fill="#e2e8f0" />
          <line x1="48" y1="71" x2="48" y2="79" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Signal arcs */}
        <path d="M62 72C68 70 72 66 74 60" stroke="#67e8f9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M67 79C75 76 80 71 83 63" stroke="#67e8f9" strokeOpacity="0.65" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'experiments') {
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="flaskLiquid" x1="28" y1="48" x2="68" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        {/* Flask outline */}
        <path
          d="M38 18H58V34L75 68C78 74 74 82 66 82H30C22 82 18 74 21 68L38 34V18Z"
          fill="#0f172a"
          fillOpacity="0.4"
          stroke="#a5f3fc"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Lip */}
        <rect x="34" y="14" width="28" height="6" rx="3" fill="#67e8f9" />
        {/* Glowing Potion */}
        <path
          d="M31 53H65L72 68C74 72 71 78 65 78H31C25 78 22 72 24 68L31 53Z"
          fill="url(#flaskLiquid)"
        />
        {/* Bubbles & stars */}
        <circle cx="42" cy="65" r="4" fill="#fde047" />
        <circle cx="56" cy="68" r="3" fill="#ffffff" fillOpacity="0.85" />
        <circle cx="48" cy="56" r="2.5" fill="#67e8f9" />
        <circle cx="47" cy="40" r="3.5" fill="#facc15" />
        <circle cx="54" cy="31" r="2.5" fill="#67e8f9" />
        <path d="M72 22L74 27L79 29L74 31L72 36L70 31L65 29L70 27Z" fill="#facc15" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      {/* Open Storybook */}
      <path
        d="M14 34C26 30 38 32 48 40V76C38 69 26 67 14 71V34Z"
        fill="#f8fafc"
        stroke="#c084fc"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M82 34C70 30 58 32 48 40V76C58 69 70 67 82 71V34Z"
        fill="#e2e8f0"
        stroke="#c084fc"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Book cover base */}
      <path d="M12 72L48 80L84 72" stroke="#a855f7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Page lines */}
      <path d="M22 44C29 42 36 43 41 46" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 54C29 52 36 53 41 56" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M74 44C67 42 60 43 55 46" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M74 54C67 52 60 53 55 56" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      {/* Glowing golden star */}
      <path
        d="M48 14L53.2 25.5L65.8 27L56.4 35.6L59 48L48 41.8L37 48L39.6 35.6L30.2 27L42.8 25.5L48 14Z"
        fill="#facc15"
        stroke="#fef08a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BadgeIllustration({ iconType, earned }) {
  const ringColor = earned ? '#facc15' : '#64748b';
  const bgColor = earned ? '#1e296d' : '#161c3d';

  return (
    <svg width="68" height="68" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <circle cx="36" cy="36" r="31" fill={bgColor} stroke={ringColor} strokeWidth="3.5" strokeDasharray={earned ? undefined : '5 4'} />
      <circle cx="36" cy="36" r="24" fill={earned ? '#283685' : '#1e244c'} />
      {iconType === 'planet' && (
        <g>
          <circle cx="36" cy="36" r="12" fill="#fb923c" />
          <ellipse cx="36" cy="36" rx="19" ry="6" transform="rotate(-20 36 36)" stroke="#fde047" strokeWidth="3" />
        </g>
      )}
      {iconType === 'satellite' && (
        <g transform="rotate(-25 36 36)">
          <rect x="18" y="30" width="10" height="12" rx="2" fill="#38bdf8" />
          <rect x="44" y="30" width="10" height="12" rx="2" fill="#38bdf8" />
          <rect x="29" y="28" width="14" height="16" rx="4" fill="#c084fc" />
          <circle cx="36" cy="36" r="3" fill="#facc15" />
        </g>
      )}
      {iconType === 'flask' && (
        <g>
          <path d="M31 20H41V29L49 46C50 49 48 52 45 52H27C24 52 22 49 23 46L31 29V20Z" fill="#fb7185" stroke="#ffffff" strokeWidth="2" />
          <circle cx="35" cy="43" r="2.5" fill="#fde047" />
          <circle cx="40" cy="38" r="2" fill="#ffffff" />
        </g>
      )}
      {iconType === 'star' && (
        <path
          d="M36 18L40.5 28.5L52 29.8L43.4 37.4L45.8 48.8L36 43L26.2 48.8L28.6 37.4L20 29.8L31.5 28.5L36 18Z"
          fill={earned ? '#facc15' : '#94a3b8'}
        />
      )}
    </svg>
  );
}

