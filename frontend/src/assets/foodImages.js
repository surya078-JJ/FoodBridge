// Self-contained high-resolution SVG illustrations encoded as data URIs
// Guarantees crisp visuals offline or online without broken external image URLs.

const encodeSvg = (svg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const HERO_FOOD_IMAGE = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dcfce7"/>
      <stop offset="100%" stop-color="#bbf7d0"/>
    </linearGradient>
    <linearGradient id="boxGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#166534"/>
      <stop offset="100%" stop-color="#14532d"/>
    </linearGradient>
  </defs>
  <rect width="800" height="560" rx="28" fill="url(#bg)"/>
  <circle cx="650" cy="110" r="85" fill="#86efac" opacity="0.45"/>
  <circle cx="140" cy="450" r="110" fill="#86efac" opacity="0.4"/>
  <!-- Table Surface -->
  <rect x="70" y="395" width="660" height="30" rx="15" fill="#15803d" opacity="0.2"/>
  <!-- Crate -->
  <rect x="210" y="210" width="380" height="190" rx="20" fill="url(#boxGrad)"/>
  <rect x="228" y="230" width="344" height="24" rx="8" fill="#22c55e" opacity="0.25"/>
  <text x="400" y="318" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#ffffff" text-anchor="middle">FOODBRIDGE</text>
  <text x="400" y="352" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#dcfce7" text-anchor="middle">FRESH SURPLUS • ZERO WASTE</text>
  <!-- Fresh Vegetables & Bread peeking out -->
  <circle cx="290" cy="190" r="46" fill="#f97316"/>
  <path d="M285 144 C295 120, 315 124, 305 148" fill="#16a34a"/>
  <ellipse cx="385" cy="182" rx="64" ry="42" fill="#f59e0b"/>
  <path d="M350 165 Q385 150 420 165" stroke="#fef3c7" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="485" cy="186" r="44" fill="#ef4444"/>
  <circle cx="472" cy="172" r="10" fill="#fca5a5" opacity="0.5"/>
  <path d="M485 142 C480 122, 504 120, 496 144" fill="#16a34a"/>
  <circle cx="545" cy="200" r="32" fill="#22c55e"/>
  <circle cx="235" cy="202" r="30" fill="#84cc16"/>
  <!-- Floating Heart Badge -->
  <circle cx="620" cy="190" r="46" fill="#ffffff"/>
  <path d="M620 212 C620 212, 594 196, 594 179 C594 170, 602 164, 610 164 C615 164, 618 167, 620 171 C622 167, 625 164, 630 164 C638 164, 646 170, 646 179 C646 196, 620 212, 620 212 Z" fill="#166534"/>
</svg>
`);

export const CATEGORY_IMAGES = {
  'Cooked Meals': encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#fef3c7"/>
      <circle cx="300" cy="215" r="130" fill="#ffffff" stroke="#e5e7eb" stroke-width="8"/>
      <circle cx="300" cy="215" r="98" fill="#fed7aa"/>
      <circle cx="265" cy="195" r="24" fill="#16a34a"/>
      <circle cx="330" cy="190" r="26" fill="#ea580c"/>
      <circle cx="295" cy="242" r="28" fill="#ca8a04"/>
      <circle cx="342" cy="240" r="18" fill="#dc2626"/>
      <path d="M240 120 Q250 95 240 75 M300 112 Q310 87 300 67 M360 120 Q370 95 360 75" stroke="#9ca3af" stroke-width="6" stroke-linecap="round" fill="none"/>
    </svg>
  `),
  'Bakery & Bread': encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#ffedd5"/>
      <ellipse cx="300" cy="235" rx="165" ry="75" fill="#d97706"/>
      <ellipse cx="300" cy="220" rx="150" ry="62" fill="#f59e0b"/>
      <path d="M210 205 L245 180 M280 200 L315 175 M350 205 L385 180" stroke="#fef3c7" stroke-width="8" stroke-linecap="round"/>
      <circle cx="170" cy="275" r="38" fill="#fbbf24"/>
      <circle cx="430" cy="275" r="38" fill="#fbbf24"/>
    </svg>
  `),
  'Fresh Produce': encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#dcfce7"/>
      <circle cx="230" cy="225" r="68" fill="#ef4444"/>
      <path d="M230 156 C225 135, 252 135, 242 158" fill="#166534"/>
      <circle cx="355" cy="215" r="74" fill="#f97316"/>
      <path d="M355 140 C350 118, 378 120, 368 142" fill="#15803d"/>
      <ellipse cx="300" cy="275" rx="95" ry="45" fill="#22c55e"/>
      <ellipse cx="290" cy="268" rx="68" ry="26" fill="#4ade80"/>
    </svg>
  `),
  'Packaged Food': encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#e0f2fe"/>
      <rect x="175" y="110" width="130" height="190" rx="14" fill="#166534"/>
      <rect x="195" y="140" width="90" height="60" rx="8" fill="#dcfce7"/>
      <rect x="315" y="140" width="120" height="160" rx="14" fill="#ea580c"/>
      <rect x="335" y="168" width="80" height="50" rx="8" fill="#ffedd5"/>
      <circle cx="240" cy="245" r="20" fill="#86efac"/>
      <circle cx="375" cy="255" r="18" fill="#fed7aa"/>
    </svg>
  `),
  'Dairy & Beverages': encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#ede9fe"/>
      <rect x="200" y="120" width="90" height="185" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <polygon points="200,120 245,82 290,120" fill="#2563eb"/>
      <rect x="216" y="160" width="58" height="75" rx="6" fill="#dbeafe"/>
      <rect x="320" y="155" width="90" height="150" rx="18" fill="#f59e0b"/>
      <rect x="342" y="115" width="46" height="40" rx="8" fill="#fbbf24"/>
      <rect x="335" y="195" width="60" height="55" rx="8" fill="#fef3c7"/>
    </svg>
  `),
};

export const getFoodImageByCategory = (category) =>
  CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Cooked Meals'];
