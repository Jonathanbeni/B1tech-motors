/**
 * Voiture du haut de page (dessin vectoriel).
 * Pour mettre une vraie photo : placer public/images/voiture.png (PNG détouré) et remplacer
 * le <svg> ci-dessous par :
 *   <Image src="/images/voiture.png" alt="" fill className="photo" priority />
 * (import Image from "next/image").
 */
export default function HeroArt() {
  return (
      <svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="spot" cx=".55" cy=".42" r=".55"><stop offset="0" stopColor="#3A4147" stopOpacity=".9"/><stop offset=".6" stopColor="#1A1D20" stopOpacity=".4"/><stop offset="1" stopColor="#0E1012" stopOpacity="0"/></radialGradient>
          <linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5F676C"/><stop offset=".6" stopColor="#2A2F33"/><stop offset="1" stopColor="#3E464B"/></linearGradient>
          <linearGradient id="paint" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8A949A"/><stop offset=".18" stopColor="#4D565C"/><stop offset=".42" stopColor="#262B2F"/><stop offset=".62" stopColor="#3A4247"/><stop offset=".78" stopColor="#1A1E21"/><stop offset="1" stopColor="#0B0D0E"/>
          </linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5D6B74"/><stop offset=".45" stopColor="#1C2227"/><stop offset="1" stopColor="#0B0E10"/></linearGradient>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F2F4F5"/><stop offset=".5" stopColor="#8C959A"/><stop offset="1" stopColor="#3B4247"/></linearGradient>
          <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".55"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22272B"/><stop offset="1" stopColor="#0E1012" stopOpacity="0"/></linearGradient>
          <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#FFF4DC" stopOpacity=".5"/><stop offset="1" stopColor="#FFF4DC" stopOpacity="0"/></linearGradient>
          <filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
          <filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>
          <clipPath id="bodyclip"><path id="bodyp" d="M38 512 C26 492 30 462 58 452 L200 424 C290 410 352 404 392 400 C462 346 520 314 604 306 C690 300 770 306 832 334 C890 360 936 382 958 404 C978 420 980 458 970 492 L966 522 L862 526 A94 94 0 0 0 676 526 L316 526 A94 94 0 0 0 130 526 L60 524 Z"/></clipPath>
          <g id="whl">
            <circle r="80" fill="#0A0B0C"/>
            <circle r="80" fill="none" stroke="#24292D" strokeWidth="3"/>
            <circle r="74" fill="none" stroke="#151719" strokeWidth="5" strokeDasharray="3 5"/>
            <circle r="58" fill="url(#rim)"/>
            <path d="M-30-38 A48 48 0 0 1 36 -32 L26 -22 A34 34 0 0 0 -22 -27Z" fill="#E5431A"/>
            <g fill="#15181A">
              <path id="gap" d="M-9-52 L9-52 L5-14 L-5-14Z"/>
              <use href="#gap" transform="rotate(72)"/><use href="#gap" transform="rotate(144)"/><use href="#gap" transform="rotate(216)"/><use href="#gap" transform="rotate(288)"/>
            </g>
            <circle r="58" fill="none" stroke="#C9CED1" strokeWidth="2"/>
            <circle r="15" fill="url(#rim)" stroke="#2A2F33" strokeWidth="2"/>
            <circle r="5" fill="#E5431A"/>
          </g>
        </defs>

        {/* halo studio + repères */}
        <rect width="1000" height="760" fill="url(#spot)"/>
        <g stroke="#2C3136" strokeWidth="1" fill="none"><path d="M0 610H1000"/><path d="M540 40V600" strokeDasharray="3 7"/></g>
        <g transform="translate(760 210)" opacity=".55"><g className="spin"><path d="M215.0 0.0 L214.5 14.6 L248.8 24.0 L242.0 62.6 L206.6 59.6 L202.0 73.5 L196.6 87.1 L225.6 107.6 L206.0 141.6 L173.7 126.7 L164.7 138.2 L154.9 149.1 L175.2 178.3 L145.2 203.5 L119.9 178.5 L107.5 186.2 L94.6 193.1 L103.7 227.5 L66.8 240.9 L51.6 208.7 L37.3 211.7 L22.8 213.8 L19.6 249.2 L-19.6 249.2 L-22.8 213.8 L-37.3 211.7 L-51.6 208.7 L-66.8 240.9 L-103.7 227.5 L-94.6 193.1 L-107.5 186.2 L-119.9 178.5 L-145.2 203.5 L-175.2 178.3 L-154.9 149.1 L-164.7 138.2 L-173.7 126.7 L-206.0 141.6 L-225.6 107.6 L-196.6 87.1 L-202.0 73.5 L-206.6 59.6 L-242.0 62.6 L-248.8 24.0 L-214.5 14.6 L-215.0 0.0 L-214.5 -14.6 L-248.8 -24.0 L-242.0 -62.6 L-206.6 -59.6 L-202.0 -73.5 L-196.6 -87.1 L-225.6 -107.6 L-206.0 -141.6 L-173.7 -126.7 L-164.7 -138.2 L-154.9 -149.1 L-175.2 -178.3 L-145.2 -203.5 L-119.9 -178.5 L-107.5 -186.2 L-94.6 -193.1 L-103.7 -227.5 L-66.8 -240.9 L-51.6 -208.7 L-37.3 -211.7 L-22.8 -213.8 L-19.6 -249.2 L19.6 -249.2 L22.8 -213.8 L37.3 -211.7 L51.6 -208.7 L66.8 -240.9 L103.7 -227.5 L94.6 -193.1 L107.5 -186.2 L119.9 -178.5 L145.2 -203.5 L175.2 -178.3 L154.9 -149.1 L164.7 -138.2 L173.7 -126.7 L206.0 -141.6 L225.6 -107.6 L196.6 -87.1 L202.0 -73.5 L206.6 -59.6 L242.0 -62.6 L248.8 -24.0 L214.5 -14.6Z" fill="url(#st)"/><circle r="170" fill="#141618"/><circle r="56" fill="#2A2F33"/><circle r="22" fill="#0E1012"/></g></g>
        <path d="M120 150 C340 80 700 70 930 210" fill="none" stroke="#E5431A" strokeWidth="2.5"/>
        <circle cx="120" cy="150" r="5" fill="#E5431A"/>
        <g fill="none" stroke="#4A5157"><path d="M880 640h40v-40M60 120h-30v30"/></g>

        {/* sol */}
        <ellipse cx="510" cy="612" rx="440" ry="60" fill="url(#floor)"/>
        {/* faisceau des phares */}
        <path d="M80 470 L20 440 L20 520 Z" fill="url(#beam)" filter="url(#blur8)"/>

        <g transform="translate(10 0)">
          {/* ombre portée */}
          <ellipse cx="500" cy="604" rx="470" ry="20" fill="#000" opacity=".75" filter="url(#blur8)"/>
          <ellipse cx="220" cy="604" rx="90" ry="8" fill="#000" filter="url(#blur3)"/>
          <ellipse cx="770" cy="604" rx="90" ry="8" fill="#000" filter="url(#blur3)"/>
          {/* lueur rouge sous caisse */}
          <ellipse cx="500" cy="590" rx="380" ry="14" fill="#E5431A" opacity=".35" filter="url(#blur8)"/>

          {/* carrosserie */}
          <use href="#bodyp" fill="url(#paint)"/>
          <g clipPath="url(#bodyclip)">
            {/* ligne d'épaule lumineuse */}
            <path d="M60 462 C300 430 600 418 966 408" stroke="#C9D0D4" strokeWidth="3" fill="none" opacity=".7"/>
            <path d="M60 470 C300 440 600 430 966 420 L966 440 C600 450 300 462 60 490Z" fill="#fff" opacity=".07"/>
            {/* bas de caisse */}
            <path d="M0 500 C300 494 700 492 1000 486 V540 H0Z" fill="#0B0D0E" opacity=".55"/>
            <path d="M330 512 H670" stroke="#4A5257" strokeWidth="2"/>
            {/* reflet animé */}
            <rect className="sweep" x="-260" y="280" width="180" height="300" fill="url(#sheen)" opacity=".35" transform="skewX(-20)"/>
          </g>
          {/* vitres */}
          <path d="M432 402 C492 352 540 328 606 320 C676 314 744 318 794 342 C818 354 834 368 844 382 L640 392 Z" fill="url(#glass)"/>
          <path d="M432 402 C492 352 540 328 606 320 L616 392Z" fill="url(#glass)"/>
          <path d="M612 320 L620 396" stroke="#0B0D0E" strokeWidth="12"/>
          <path d="M470 380 C510 350 545 336 585 330" stroke="#9FB0BA" strokeWidth="3" opacity=".5" fill="none"/>
          <path d="M432 402 C492 352 540 328 606 320 C676 314 744 318 794 342 C818 354 834 368 844 382" fill="none" stroke="#7A848A" strokeWidth="2"/>
          {/* portières */}
          <g fill="none" stroke="#0B0D0E" strokeWidth="2.5" opacity=".9"><path d="M420 404 C414 450 418 490 430 522"/><path d="M630 398 C628 446 630 490 640 522"/><path d="M846 384 C852 420 856 470 852 520"/></g>
          <g fill="#9AA3A8"><rect x="540" y="438" width="40" height="6" rx="3"/><rect x="752" y="432" width="38" height="6" rx="3"/></g>
          {/* rétroviseur */}
          <path d="M440 402 C436 386 450 376 470 378 L478 398 Z" fill="#1A1E21" stroke="#5A6369" strokeWidth="1.5"/>
          {/* phare LED */}
          <path d="M56 458 L150 440 C160 440 164 446 158 452 L70 470 C60 472 52 466 56 458Z" fill="#E8EEF2"/>
          <path d="M66 462 L150 446" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
          <ellipse cx="80" cy="462" rx="70" ry="22" fill="#fff" opacity=".18" filter="url(#blur8)"/>
          {/* calandre / bouclier */}
          <path d="M44 494 L120 490 L118 508 L52 512Z" fill="#0B0D0E"/>
          <g stroke="#2E3438" strokeWidth="2"><path d="M56 498H112M58 504H112"/></g>
          {/* feu arrière */}
          <path d="M930 396 L966 410 C972 418 972 428 966 432 L924 420Z" fill="#E5431A"/>
          <path d="M934 404 L962 414" stroke="#FFB49A" strokeWidth="2"/>
          <ellipse cx="955" cy="418" rx="40" ry="16" fill="#E5431A" opacity=".35" filter="url(#blur8)"/>
          {/* logo */}
          <text x="700" y="482" fontFamily="'Exo 2',sans-serif" fontStyle="italic" fontWeight="900" fontSize="22" fill="#E5431A" opacity=".9">B1</text>
          <text x="733" y="482" fontFamily="'Exo 2',sans-serif" fontStyle="italic" fontWeight="800" fontSize="13" fill="#AEB6BB" opacity=".9">TECH MOTORS</text>

          {/* roues */}
          <g transform="translate(223 528)"><g className="roll"><use href="#whl"/></g></g>
          <g transform="translate(769 528)"><g className="roll"><use href="#whl"/></g></g>
          {/* passages de roue (ombre interne) */}
          <path d="M130 526 A94 94 0 0 1 316 526" fill="none" stroke="#050607" strokeWidth="6"/>
          <path d="M676 526 A94 94 0 0 1 862 526" fill="none" stroke="#050607" strokeWidth="6"/>
          {/* arête de toit */}
          <path d="M392 400 C462 346 520 314 604 306 C690 300 770 306 832 334" fill="none" stroke="#B9C2C7" strokeWidth="2" opacity=".6"/>
        </g>
        {/* cotes techniques */}
        <g fontFamily="Archivo,sans-serif" fontSize="11" letterSpacing="2" fill="#6E767B">
          <path d="M233 650H779" stroke="#3A4045"/><path d="M233 642v16M779 642v16" stroke="#3A4045"/>
          <text x="506" y="676" textAnchor="middle">ENTRETIEN · RÉPARATION · DIAGNOSTIC</text>
        </g>
      </svg>
  );
}
