export default function ZoneMap() {
  return (
<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice">
      <g stroke="#262A2E" strokeWidth="1"><path d="M0 50H600M0 100H600M0 150H600M0 200H600M0 250H600M0 300H600M0 350H600M0 400H600M0 450H600M50 0V500M100 0V500M150 0V500M200 0V500M250 0V500M300 0V500M350 0V500M400 0V500M450 0V500M500 0V500M550 0V500"/></g>
      <g fill="none" stroke="#4A5157" strokeWidth="1.5" strokeDasharray="5 6">
        <path d="M250 40 C330 50 420 70 450 150 C470 210 430 260 380 290 C340 320 300 300 250 280 C220 230 200 140 250 40Z"/>
        <path d="M250 280 C200 300 150 290 110 320 C80 360 120 400 170 410 C210 380 240 330 250 280Z"/>
        <path d="M250 280 C300 300 340 320 380 290 C420 350 400 440 330 470 C270 470 220 430 170 410 C210 380 240 330 250 280Z"/>
      </g>
      <g fontFamily="Archivo,sans-serif" fontSize="12" letterSpacing="2" fill="#6E767B"><text x="330" y="120">AIN</text><text x="120" y="360">RHÔNE</text><text x="300" y="420">ISÈRE</text></g>
      <circle cx="330" cy="170" r="150" fill="#E5431A" opacity=".08"/>
      <circle cx="330" cy="170" r="150" fill="none" stroke="#E5431A" strokeWidth="1.5" strokeDasharray="2 6"/>
      <circle cx="330" cy="170" r="70" fill="none" stroke="#E5431A" strokeWidth="1" opacity=".5"/>
      <circle cx="330" cy="170" r="9" fill="#E5431A"/><circle cx="330" cy="170" r="20" fill="none" stroke="#E5431A" strokeWidth="2"><animate attributeName="r" values="10;30" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite"/></circle>
      <text x="348" y="166" fontFamily="Archivo,sans-serif" fontSize="15" fontWeight="600" fill="#fff">Bourg-en-Bresse</text>
      <text x="348" y="186" fontFamily="Archivo,sans-serif" fontSize="12" fill="#8E959A">rayon de 50 km</text>
    </svg>
  );
}
