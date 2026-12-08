/**
 * Scène « intervention à domicile » : l'utilitaire atelier devant une maison.
 * Illustration provisoire — à remplacer par une vraie photo :
 *   <Image src="/images/christophe.jpg" alt="Christophe Bahati en intervention" fill sizes="(max-width: 860px) 100vw, 50vw" style={{ objectFit: "cover" }} />
 */
export default function AboutArt() {
  return (
<svg viewBox="290 0 880 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="v-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9D3D9"/><stop offset="1" stopColor="#EEF1F2"/></linearGradient>
        <linearGradient id="v-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FAFBFB"/><stop offset="1" stopColor="#D5DADD"/></linearGradient>
        <linearGradient id="v-car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C666B"/><stop offset="1" stopColor="#2B3033"/></linearGradient>
        <radialGradient id="v-sun" cx=".78" cy=".2" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
        <g id="v-wheel"><circle r="40" fill="#1F2427"/><circle r="22" fill="#9AA3A8"/><circle r="22" fill="none" stroke="#6E777C" strokeWidth="4" strokeDasharray="6 6"/><circle r="7" fill="#3A4045"/></g>
      </defs>
      <rect width="1380" height="560" fill="url(#v-sky)"/>
      <rect width="1380" height="560" fill="url(#v-sun)"/>
      {/* collines lointaines */}
      <path d="M0 330 C200 280 340 300 520 285 S860 250 1040 275 1300 260 1380 270V560H0Z" fill="#B7C3BF"/>
      {/* maison */}
      <g>
        <path d="M60 205 250 95 440 205Z" fill="#7B4A3A"/><path d="M60 205 250 95 440 205" fill="none" stroke="#5E372B" strokeWidth="6"/>
        <rect x="88" y="205" width="324" height="200" fill="#EDE6DC"/>
        <rect x="88" y="205" width="324" height="14" fill="#D9CFC2"/>
        <rect x="128" y="250" width="70" height="62" fill="#6F8590"/><rect x="128" y="250" width="70" height="62" fill="none" stroke="#fff" strokeWidth="6"/><path d="M163 250v62M128 281h70" stroke="#fff" strokeWidth="4"/>
        <rect x="290" y="285" width="84" height="120" fill="#4A5259"/><circle cx="360" cy="348" r="4" fill="#D8C089"/>
        <rect x="230" y="250" width="40" height="40" fill="#6F8590"/><rect x="230" y="250" width="40" height="40" fill="none" stroke="#fff" strokeWidth="5"/>
      </g>
      {/* haie */}
      <path d="M0 395 q30-34 60 0 q30-34 60 0V420H0Z" fill="#6E8B6C"/>
      <path d="M440 400 q25-30 50 0 q25-30 50 0 q25-30 50 0V420H440Z" fill="#6E8B6C"/>
      {/* sol / allée */}
      <rect y="405" width="1380" height="155" fill="#C3C7C9"/>
      <path d="M0 405H1380" stroke="#ABB1B4" strokeWidth="3"/>
      <path d="M120 560 360 405h560l280 155Z" fill="#B3B8BB"/>
      {/* utilitaire atelier */}
      <g transform="translate(470 175)">
        <ellipse cx="300" cy="295" rx="320" ry="20" fill="#000" opacity=".16"/>
        <path d="M20 60Q20 20 60 20H470Q500 20 520 50L585 145Q600 160 600 185V255Q600 270 585 270H20Z" fill="url(#v-body)" stroke="#AEB5B9" strokeWidth="3"/>
        <path d="M478 32 548 135H478Z" fill="#3E4A52"/><path d="M490 44 530 108" stroke="#8FA3AE" strokeWidth="6" opacity=".6"/>
        <rect x="20" y="180" width="580" height="30" fill="#C8352A"/>
        <rect x="20" y="210" width="580" height="8" fill="#33393D"/>
        {/* porte latérale ouverte : outillage */}
        <rect x="250" y="40" width="200" height="214" rx="4" fill="#2B3033"/>
        <rect x="262" y="52" width="176" height="190" fill="#3A4247"/>
        <g fill="#C8352A"><rect x="272" y="62" width="70" height="34" rx="3"/><rect x="272" y="104" width="70" height="34" rx="3"/><rect x="272" y="146" width="70" height="34" rx="3"/><rect x="272" y="188" width="70" height="44" rx="3"/></g>
        <g fill="#7C868B"><rect x="300" y="76" width="14" height="5" rx="2"/><rect x="300" y="118" width="14" height="5" rx="2"/><rect x="300" y="160" width="14" height="5" rx="2"/><rect x="300" y="205" width="14" height="5" rx="2"/></g>
        <g stroke="#C9D0D3" strokeWidth="5" strokeLinecap="round"><path d="M362 64v56M378 64v66M394 64v48M410 64v60M426 64v52"/></g>
        <rect x="356" y="150" width="76" height="82" rx="4" fill="#545D62"/>
        <path d="M368 172h52M368 192h52M368 212h52" stroke="#7D878C" strokeWidth="4"/>
        {/* lettrage */}
        <text x="40" y="118" fontFamily="'Exo 2',sans-serif" fontStyle="italic" fontWeight="900" fontSize="46" fill="#C8352A">B1</text>
        <text x="40" y="152" fontFamily="'Exo 2',sans-serif" fontStyle="italic" fontWeight="800" fontSize="22" fill="#33393D">TECH MOTORS</text>
        <rect x="560" y="200" width="30" height="12" rx="3" fill="#F3C86A"/>
        <use href="#v-wheel" x="130" y="268"/><use href="#v-wheel" x="500" y="268"/>
      </g>
      {/* voiture client, capot ouvert */}
      <g transform="translate(1110 300)">
        <ellipse cx="120" cy="168" rx="170" ry="14" fill="#000" opacity=".15"/>
        <path d="M-20 140V105Q-20 85 0 80L60 70 105 30Q115 22 130 22H210Q228 22 236 36L262 80Q280 84 280 104V140Z" fill="url(#v-car)"/>
        <path d="M118 36H200L222 74H96Z" fill="#9FB1BB"/><path d="M158 36V74" stroke="#2B3033" strokeWidth="5"/>
        <path d="M-20 82 -2 12 64 70Z" fill="#4A5357" stroke="#2B3033" strokeWidth="3"/>
        <rect x="-14" y="100" width="18" height="10" rx="2" fill="#F3E3A8"/>
        <use href="#v-wheel" transform="translate(42 146) scale(.82)"/>
        <use href="#v-wheel" transform="translate(218 146) scale(.82)"/>
      </g>
      {/* caisse à outils au sol */}
      <g transform="translate(1035 410)"><rect width="66" height="36" rx="4" fill="#C8352A"/><rect y="0" width="66" height="10" rx="3" fill="#A82A21"/><path d="M20 0v-10h26V0" fill="none" stroke="#33393D" strokeWidth="5"/></g>
    </svg>
  );
}
