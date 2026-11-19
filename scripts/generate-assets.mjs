// Generates bespoke obsidian + burnt-coral PNG assets for DayanaOS Web
// using @resvg/resvg-js (wallpapers, @elm-as avatar fallback, 15 project previews).
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function ensureDir(relPath) {
  mkdirSync(resolve(ROOT, relPath), { recursive: true });
}

function renderSvgToPng(svg, width, background = '#09090C') {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    background,
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Segoe UI',
    },
  });
  return resvg.render().asPng();
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildDesktopWallpaperSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="bg-base" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B0B10" />
      <stop offset="50%" stop-color="#09090C" />
      <stop offset="100%" stop-color="#060608" />
    </linearGradient>
    <radialGradient id="coral-field" cx="50%" cy="28%" r="52%">
      <stop offset="0%" stop-color="#E8552E" stop-opacity="0.16" />
      <stop offset="55%" stop-color="#FF6B35" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#09090C" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="slate-field" cx="84%" cy="82%" r="42%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#09090C" stop-opacity="0" />
    </radialGradient>
    <pattern id="draft-grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#FFFFFF" stroke-opacity="0.028" stroke-width="1" />
    </pattern>
    <pattern id="sub-grid" width="192" height="192" patternUnits="userSpaceOnUse">
      <path d="M 192 0 L 0 0 0 192" fill="none" stroke="#E8552E" stroke-opacity="0.045" stroke-width="1" />
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="url(#bg-base)" />
  <rect width="1920" height="1080" fill="url(#draft-grid)" />
  <rect width="1920" height="1080" fill="url(#sub-grid)" />
  <rect width="1920" height="1080" fill="url(#coral-field)" />
  <rect width="1920" height="1080" fill="url(#slate-field)" />
  <!-- Subtle architectural horizon & reticle watermark -->
  <line x1="120" y1="540" x2="1800" y2="540" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1" stroke-dasharray="6 10" />
  <line x1="960" y1="90" x2="960" y2="990" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1" stroke-dasharray="6 10" />
  <circle cx="960" cy="540" r="240" fill="none" stroke="#FFFFFF" stroke-opacity="0.035" stroke-width="1" />
  <circle cx="960" cy="540" r="360" fill="none" stroke="#E8552E" stroke-opacity="0.05" stroke-width="1" stroke-dasharray="4 8" />
  <!-- Central geometric ElmasCore emblem watermark (ultra low contrast) -->
  <g transform="translate(888, 474) scale(1.3)" opacity="0.06">
    <path d="M 0 50 L 25 0 L 65 0 L 55 20 L 35 20 L 25 40 L 60 40 L 50 60 L 25 60 L 35 80 L 25 100 Z" fill="#FF6B35" />
    <path d="M 32 100 L 85 100 L 110 50 L 85 0 L 72 0 L 62 20 L 75 20 L 90 50 L 75 80 L 42 80 Z" fill="#FFFFFF" />
  </g>
  <!-- Precision corner fiducials -->
  <g stroke="#E8552E" stroke-opacity="0.35" stroke-width="1.5" fill="none">
    <path d="M 48 82 L 48 48 L 82 48" />
    <path d="M 1838 48 L 1872 48 L 1872 82" />
    <path d="M 48 998 L 48 1032 L 82 1032" />
    <path d="M 1838 1032 L 1872 1032 L 1872 998" />
  </g>
</svg>`;
}

function buildLockscreenWallpaperSvg() {
  const ticks = [];
  for (let y = 120; y <= 960; y += 40) {
    const len = y % 160 === 0 ? 16 : 8;
    const op = y % 160 === 0 ? '0.28' : '0.12';
    ticks.push(`<line x1="36" y1="${y}" x2="${36 + len}" y2="${y}" stroke="#E8552E" stroke-opacity="${op}" stroke-width="1.2" />`);
    ticks.push(`<line x1="${1884 - len}" y1="${y}" x2="1884" y2="${y}" stroke="#E8552E" stroke-opacity="${op}" stroke-width="1.2" />`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="ls-base" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#09090C" />
      <stop offset="55%" stop-color="#0D0D13" />
      <stop offset="100%" stop-color="#060608" />
    </linearGradient>
    <radialGradient id="zenith-glow" cx="50%" cy="18%" r="45%">
      <stop offset="0%" stop-color="#E8552E" stop-opacity="0.18" />
      <stop offset="50%" stop-color="#FF6B35" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#09090C" stop-opacity="0" />
    </radialGradient>
    <pattern id="ls-grid" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#FFFFFF" stroke-opacity="0.022" stroke-width="1" />
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="url(#ls-base)" />
  <rect width="1920" height="1080" fill="url(#ls-grid)" />
  <rect width="1920" height="1080" fill="url(#zenith-glow)" />
  <circle cx="960" cy="240" r="320" fill="none" stroke="#E8552E" stroke-opacity="0.08" stroke-width="1" />
  <circle cx="960" cy="240" r="460" fill="none" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1" stroke-dasharray="4 10" />
  ${ticks.join('\n  ')}
</svg>`;
}

function buildAvatarFallbackSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="av-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#17171F" />
      <stop offset="100%" stop-color="#09090C" />
    </linearGradient>
    <linearGradient id="av-coral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF7B52" />
      <stop offset="100%" stop-color="#E8552E" />
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="48" fill="url(#av-bg)" />
  <rect x="4" y="4" width="248" height="248" rx="44" fill="none" stroke="#E8552E" stroke-opacity="0.45" stroke-width="2" />
  <g transform="translate(56, 62) scale(1.3)">
    <path d="M 0 50 L 25 0 L 65 0 L 55 20 L 35 20 L 25 40 L 60 40 L 50 60 L 25 60 L 35 80 L 25 100 Z" fill="url(#av-coral)" />
    <path d="M 32 100 L 85 100 L 110 50 L 85 0 L 72 0 L 62 20 L 75 20 L 90 50 L 75 80 L 42 80 Z" fill="#A1A19A" />
  </g>
</svg>`;
}

async function generateAvatarPng() {
  const outPath = resolve(ROOT, 'public/branding/elm-as-avatar.png');
  const avatarUrl = 'https://avatars.githubusercontent.com/u/122562125?v=4';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(avatarUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      // Validate PNG magic signature (89 50 4E 47) so we never save JPEG/HTML under .png
      const isPng = buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
      if (isPng) {
        writeFileSync(outPath, buf);
        console.log(`[assets] Downloaded PNG avatar -> public/branding/elm-as-avatar.png (${(buf.length / 1024).toFixed(1)} KB)`);
        return;
      }
      // If GitHub served JPEG, embed inside SVG frame and rasterize to crisp PNG
      const isJpeg = buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8;
      if (isJpeg) {
        const b64 = buf.toString('base64');
        const wrappedSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <clipPath id="round"><rect width="256" height="256" rx="48" /></clipPath>
  </defs>
  <rect width="256" height="256" rx="48" fill="#09090C" />
  <image href="data:image/jpeg;base64,${b64}" width="256" height="256" clip-path="url(#round)" preserveAspectRatio="xMidYMid slice" />
  <rect x="2" y="2" width="252" height="252" rx="46" fill="none" stroke="#E8552E" stroke-opacity="0.55" stroke-width="3" />
</svg>`;
        const png = renderSvgToPng(wrappedSvg, 256, '#09090C');
        writeFileSync(outPath, png);
        console.log(`[assets] Rasterized GitHub avatar -> public/branding/elm-as-avatar.png (${(png.length / 1024).toFixed(1)} KB)`);
        return;
      }
    }
  } catch (err) {
    console.warn(`[assets] Remote GitHub avatar unreachable, rendering local monogram PNG:`, err?.message || err);
  }
  const png = renderSvgToPng(buildAvatarFallbackSvg(), 256, '#09090C');
  writeFileSync(outPath, png);
  console.log(`[assets] Generated monogram fallback -> public/branding/elm-as-avatar.png (${(png.length / 1024).toFixed(1)} KB)`);
}

const PROJECTS = [
  {
    slug: 'openstats',
    code: 'SYS-01 // DATA & STATS',
    title: 'OpenStats',
    subtitle: 'Studio Statistique Souverain · DuckDB + SciPy',
    repo: 'elm-as/OpenStats',
    tags: ['Python', 'DuckDB', 'SciPy', 'v1.0.0-rc.2'],
    accent: '#FF6B35',
    secondary: '#38BDF8',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">DUCKDB // BOOTSTRAP 95% CI DISTRIBUTION</text>
      <line x1="60" y1="310" x2="500" y2="310" stroke="#2E2E3A" stroke-width="1.5" />
      <line x1="280" y1="95" x2="280" y2="320" stroke="#FF6B35" stroke-opacity="0.45" stroke-dasharray="4 4" stroke-width="1.5" />
      <path d="M 70 308 C 145 308, 190 120, 280 112 C 370 120, 415 308, 490 308" fill="#FF6B35" fill-opacity="0.14" stroke="#FF6B35" stroke-width="3" />
      <path d="M 185 308 L 185 210 C 215 142, 245 115, 280 112 C 315 115, 345 142, 375 210 L 375 308 Z" fill="#38BDF8" fill-opacity="0.14" />
      <!-- Boxplot whiskers -->
      <line x1="150" y1="354" x2="410" y2="354" stroke="#38BDF8" stroke-width="2" />
      <line x1="150" y1="344" x2="150" y2="364" stroke="#38BDF8" stroke-width="2" />
      <line x1="410" y1="344" x2="410" y2="364" stroke="#38BDF8" stroke-width="2" />
      <rect x="220" y="340" width="120" height="28" rx="4" fill="#181822" stroke="#FF6B35" stroke-width="2" />
      <line x1="280" y1="340" x2="280" y2="368" stroke="#FF6B35" stroke-width="2.5" />
      <text x="44" y="395" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">p = 0.0004   CI95 [0.412, 0.784]   LOCAL RUNTIME</text>`,
  },
  {
    slug: 'dm-dd',
    code: 'SYS-02 // PRODUCTION ECOSYSTEM',
    title: 'DM & DD',
    subtitle: 'DaloaMarket · DaloaDelivery · DaloaPay Escrow',
    repo: 'elm-as/DaloaMarket-v2 (+5 repos)',
    tags: ['TypeScript', 'PostgreSQL RLS', 'Google Play', 'Escrow'],
    accent: '#E8552E',
    secondary: '#10B981',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">6-NODE PRODUCTION MESH // ESCROW &amp; DISPATCH</text>
      <path d="M 150 148 L 280 214 L 410 148 M 150 284 L 280 214 L 410 284 M 280 214 L 280 342" stroke="#FF6B35" stroke-opacity="0.5" stroke-width="2" />
      <rect x="52" y="106" width="166" height="62" rx="10" fill="#15151E" stroke="#FF6B35" stroke-width="1.8" />
      <text x="70" y="134" fill="#FFFFFF" font-size="14" font-weight="700" font-family="Consolas, monospace">DaloaMarket-v2</text>
      <text x="70" y="154" fill="#A1A19A" font-size="11" font-family="Consolas, monospace">Web Commerce</text>
      <rect x="342" y="106" width="166" height="62" rx="10" fill="#15151E" stroke="#10B981" stroke-width="1.8" />
      <text x="360" y="134" fill="#FFFFFF" font-size="14" font-weight="700" font-family="Consolas, monospace">DaloaDelivery</text>
      <text x="360" y="154" fill="#10B981" font-size="11" font-family="Consolas, monospace">Live Dispatch</text>
      <rect x="196" y="186" width="168" height="62" rx="10" fill="#1D1412" stroke="#E8552E" stroke-width="2" />
      <text x="218" y="214" fill="#FF7B52" font-size="15" font-weight="700" font-family="Consolas, monospace">DaloaPay RLS</text>
      <text x="218" y="234" fill="#F5F5F0" font-size="11" font-family="Consolas, monospace">Escrow &amp; Webhooks</text>
      <rect x="52" y="266" width="166" height="58" rx="10" fill="#15151E" stroke="#2D2D3A" />
      <text x="70" y="293" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">Market-App</text>
      <text x="70" y="311" fill="#10B981" font-size="11" font-family="Consolas, monospace">Google Play Live</text>
      <rect x="342" y="266" width="166" height="58" rx="10" fill="#15151E" stroke="#2D2D3A" />
      <text x="360" y="293" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">Delivery-App</text>
      <text x="360" y="311" fill="#A1A19A" font-size="11" font-family="Consolas, monospace">Last-Mile GPS</text>
      <rect x="176" y="344" width="208" height="44" rx="8" fill="#121218" stroke="#2D2D3A" />
      <text x="196" y="371" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">docs.daloamarket.ci</text>`,
  },
  {
    slug: 'nerdsbattle',
    code: 'SYS-03 // EDTECH ARENA',
    title: 'NerdsBattle',
    subtitle: 'Duels Temps Réel · Flutter + WebSockets + AI',
    repo: 'elm-as/NerdsBattle (+2 repos)',
    tags: ['Flutter', 'Dart', 'Supabase', 'Node.js'],
    accent: '#FF6B35',
    secondary: '#F59E0B',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">REAL-TIME ELO DUEL BRACKET // WEBSOCKET SYNC</text>
      <rect x="48" y="96" width="144" height="56" rx="8" fill="#15151E" stroke="#38BDF8" stroke-width="1.5" />
      <text x="64" y="122" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">PLAYER_01</text>
      <text x="64" y="140" fill="#38BDF8" font-size="11" font-family="Consolas, monospace">ELO 1840 · FLUTTER</text>
      <rect x="48" y="196" width="144" height="56" rx="8" fill="#15151E" stroke="#F59E0B" stroke-width="1.5" />
      <text x="64" y="222" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">PLAYER_02</text>
      <text x="64" y="240" fill="#F59E0B" font-size="11" font-family="Consolas, monospace">ELO 1815 · FLUTTER</text>
      <path d="M 192 124 L 246 124 L 246 174 L 288 174 M 192 224 L 246 224 L 246 174" fill="none" stroke="#FF6B35" stroke-width="2" />
      <rect x="288" y="142" width="212" height="64" rx="10" fill="#1C1412" stroke="#FF6B35" stroke-width="2" />
      <text x="308" y="170" fill="#FF7B52" font-size="14" font-weight="700" font-family="Consolas, monospace">ARENA WS ENGINE</text>
      <text x="308" y="190" fill="#A1A19A" font-size="11" font-family="Consolas, monospace">Tick 12ms · AI Quiz</text>
      <!-- WebSocket pulse timeline -->
      <path d="M 48 334 L 118 334 L 138 296 L 158 360 L 178 318 L 198 334 L 310 334 L 330 292 L 350 364 L 370 314 L 390 334 L 496 334" fill="none" stroke="#10B981" stroke-width="2.5" />
      <text x="48" y="390" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">NerdsBattle + NerdsBattle_app + nerdsbattle-ai-service</text>`,
  },
  {
    slug: 'lsfb-live',
    code: 'SYS-04 // COMPUTER VISION',
    title: 'LSFB Live',
    subtitle: 'Reconnaissance Langue des Signes · MediaPipe',
    repo: 'elm-as/lsfb-live',
    tags: ['Python', 'MediaPipe', 'OpenCV', 'Accessibility'],
    accent: '#10B981',
    secondary: '#FF6B35',
    schematic: () => {
      const pts = [
        [270, 325], [220, 290], [185, 250], [160, 215], [145, 185],
        [240, 240], [228, 192], [220, 154], [214, 122],
        [270, 232], [270, 180], [270, 138], [270, 104],
        [302, 238], [312, 188], [320, 148], [326, 118],
        [332, 252], [352, 214], [368, 186], [380, 160],
      ];
      const edges = [
        [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],
        [0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]
      ];
      const lines = edges.map(([a,b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#10B981" stroke-width="2.2" stroke-opacity="0.75" />`).join('');
      const nodes = pts.map(([x,y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 6 : 4.5}" fill="${i % 4 === 0 ? '#FF6B35' : '#ECFDF5'}" />`).join('');
      return `
        <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
        <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">21-POINT HAND SKELETAL GRAPH // MEDIAPIPE</text>
        <rect x="90" y="84" width="380" height="270" rx="10" fill="#09090D" stroke="#10B981" stroke-opacity="0.35" stroke-dasharray="6 4" />
        ${lines}${nodes}
        <text x="44" y="390" fill="#10B981" font-size="12" font-family="Consolas, monospace">INFERENCE: 30 FPS   LANDMARKS: 21x3   CLASS: LSFB_SIGN</text>`;
    },
  },
  {
    slug: 'escode',
    code: 'SYS-05 // DEVELOPER IDE',
    title: 'ESCode',
    subtitle: 'Éditeur & Runtime TypeScript Orienté Clavier',
    repo: 'elm-as/ESCode',
    tags: ['TypeScript', 'IDE', 'AST', 'Keybindings'],
    accent: '#FF6B35',
    secondary: '#38BDF8',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <rect x="40" y="48" width="480" height="36" rx="8" fill="#171720" stroke="#FF6B35" stroke-opacity="0.5" />
      <text x="58" y="71" fill="#FF7B52" font-size="13" font-family="Consolas, monospace">&gt; escode: run-ast-buffer --fast</text>
      <rect x="40" y="98" width="130" height="274" rx="8" fill="#101016" stroke="#23232E" />
      <text x="54" y="126" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">src/</text>
      <text x="54" y="150" fill="#FF7B52" font-size="12" font-family="Consolas, monospace">  kernel.ts</text>
      <text x="54" y="174" fill="#7A7974" font-size="12" font-family="Consolas, monospace">  ast.ts</text>
      <text x="54" y="198" fill="#7A7974" font-size="12" font-family="Consolas, monospace">  keymap.ts</text>
      <rect x="184" y="98" width="336" height="274" rx="8" fill="#0A0A0F" stroke="#23232E" />
      <text x="202" y="130" fill="#6B6B66" font-size="12" font-family="Consolas, monospace">01  export function evalBuffer(ast: Node) {</text>
      <text x="202" y="156" fill="#38BDF8" font-size="12" font-family="Consolas, monospace">02    if (!ast.valid) return Err(ast);</text>
      <text x="202" y="182" fill="#F5F5F0" font-size="12" font-family="Consolas, monospace">03    return dispatchRuntime(ast.root);</text>
      <text x="202" y="208" fill="#6B6B66" font-size="12" font-family="Consolas, monospace">04  }</text>
      <rect x="202" y="252" width="300" height="96" rx="8" fill="#14141D" stroke="#2D2D3B" />
      <text x="218" y="280" fill="#10B981" font-size="12" font-family="Consolas, monospace">[AST OK] 0 errors · 1.2ms parse</text>
      <text x="218" y="306" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">CTRL+P Command Palette Active</text>`,
  },
  {
    slug: 'kiln',
    code: 'SYS-06 // NATIVE ENGINE',
    title: 'Kiln',
    subtitle: 'Moteur 2D C++17 (Win32 + OpenGL 3.3) & Lueur',
    repo: 'elm-as/Kiln',
    tags: ['C++17', 'OpenGL 3.3', 'Win32', 'Zero Deps'],
    accent: '#F59E0B',
    secondary: '#FF6B35',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">OPENGL 3.3 FRUSTUM // 60 FPS FRAME BUDGET</text>
      <polygon points="150,120 410,120 460,290 100,290" fill="#F59E0B" fill-opacity="0.06" stroke="#F59E0B" stroke-width="1.8" />
      <rect x="135" y="238" width="120" height="22" rx="3" fill="#1E1E29" stroke="#FF6B35" stroke-width="1.5" />
      <rect x="295" y="198" width="110" height="22" rx="3" fill="#1E1E29" stroke="#FF6B35" stroke-width="1.5" />
      <rect x="172" y="206" width="28" height="28" rx="4" fill="#FF6B35" />
      <line x1="80" y1="336" x2="480" y2="336" stroke="#262632" stroke-width="10" stroke-linecap="round" />
      <line x1="80" y1="336" x2="176" y2="336" stroke="#10B981" stroke-width="10" stroke-linecap="round" />
      <text x="44" y="382" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">FRAME TIME: 2.1ms / 16.6ms   WIN32 NATIVE   0 EXT DEPS</text>`,
  },
  {
    slug: 'klasnet',
    code: 'SYS-07 // EDTECH PLATFORM',
    title: 'KlasNet',
    subtitle: 'Réseau Académique Structuré par Filières',
    repo: 'elm-as/KlasNet',
    tags: ['TypeScript', 'Taxonomy', 'Annales', 'Web'],
    accent: '#38BDF8',
    secondary: '#FF6B35',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">ACADEMIC TAXONOMY // FILIERES -&gt; MODULES -&gt; ANNALES</text>
      <rect x="190" y="88" width="180" height="48" rx="8" fill="#151520" stroke="#FF6B35" stroke-width="2" />
      <text x="220" y="117" fill="#FFFFFF" font-size="14" font-weight="700" font-family="Consolas, monospace">KLASNET ROOT</text>
      <path d="M 280 136 L 280 168 M 120 168 L 440 168 M 120 168 L 120 198 M 280 168 L 280 198 M 440 168 L 440 198" stroke="#38BDF8" stroke-width="2" fill="none" />
      <rect x="50" y="198" width="140" height="50" rx="8" fill="#14141C" stroke="#38BDF8" />
      <text x="72" y="228" fill="#38BDF8" font-size="13" font-family="Consolas, monospace">Filiere MIAGE</text>
      <rect x="210" y="198" width="140" height="50" rx="8" fill="#14141C" stroke="#38BDF8" />
      <text x="234" y="228" fill="#38BDF8" font-size="13" font-family="Consolas, monospace">Filiere DATA</text>
      <rect x="370" y="198" width="140" height="50" rx="8" fill="#14141C" stroke="#38BDF8" />
      <text x="394" y="228" fill="#38BDF8" font-size="13" font-family="Consolas, monospace">Filiere INFO</text>
      <rect x="50" y="286" width="460" height="72" rx="8" fill="#101016" stroke="#262632" />
      <text x="72" y="316" fill="#F5F5F0" font-size="12" font-family="Consolas, monospace">Modules Indexés · TD &amp; Annales Corrigées · Promotions</text>
      <text x="72" y="340" fill="#10B981" font-size="12" font-family="Consolas, monospace">STATUS: OPERATIONAL // 1 STAR ON GITHUB</text>`,
  },
  {
    slug: 'hydrogen',
    code: 'SYS-08 // RUST SYSTEMS',
    title: 'Hydrogen',
    subtitle: 'Runtime Bas-Niveau & Isolation Mémoire Rust',
    repo: 'elm-as/Hydrogen',
    tags: ['Rust', 'Zero-UB', 'Arena', 'Systems'],
    accent: '#FF6B35',
    secondary: '#F59E0B',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">ZERO-UB MEMORY ARENA &amp; LOCK-FREE RING</text>
      <rect x="48" y="96" width="464" height="68" rx="8" fill="#12121A" stroke="#2B2B38" />
      <rect x="64" y="112" width="96" height="36" rx="4" fill="#FF6B35" fill-opacity="0.25" stroke="#FF6B35" />
      <rect x="172" y="112" width="96" height="36" rx="4" fill="#FF6B35" fill-opacity="0.25" stroke="#FF6B35" />
      <rect x="280" y="112" width="96" height="36" rx="4" fill="#10B981" fill-opacity="0.2" stroke="#10B981" />
      <rect x="388" y="112" width="108" height="36" rx="4" fill="#1A1A24" stroke="#3A3A4A" stroke-dasharray="4 3" />
      <circle cx="280" cy="282" r="78" fill="none" stroke="#FF6B35" stroke-width="8" stroke-dasharray="36 12" />
      <circle cx="280" cy="282" r="46" fill="#14141D" stroke="#2E2E3A" stroke-width="2" />
      <text x="242" y="287" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">NO-GC</text>
      <text x="44" y="392" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">OWNERSHIP: STATIC   ALLOCATOR: ARENA   SAFETY: RUST</text>`,
  },
  {
    slug: 'gateshield',
    code: 'SYS-09 // DEFENSIVE PROXY',
    title: 'GateShield',
    subtitle: 'Reverse-Proxy Go · Token Bucket & Anti-Slowloris',
    repo: 'elm-as/GateShield',
    tags: ['Go', 'Token Bucket', 'Anti-Slowloris', 'Security'],
    accent: '#E8552E',
    secondary: '#10B981',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">GO TOKEN BUCKET RESERVOIR // CONNECTION GATE</text>
      <rect x="52" y="110" width="140" height="210" rx="10" fill="#101018" stroke="#E8552E" stroke-width="2" />
      <rect x="64" y="170" width="116" height="138" rx="6" fill="#E8552E" fill-opacity="0.22" stroke="#FF7B52" />
      <text x="72" y="148" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Consolas, monospace">BUCKET 100%</text>
      <path d="M 192 168 L 280 168 M 192 248 L 280 248" stroke="#10B981" stroke-width="2.5" />
      <rect x="280" y="118" width="220" height="72" rx="8" fill="#14141D" stroke="#10B981" />
      <text x="300" y="150" fill="#10B981" font-size="14" font-weight="700" font-family="Consolas, monospace">200 OK -&gt; UPSTREAM</text>
      <text x="300" y="172" fill="#A1A19A" font-size="11" font-family="Consolas, monospace">Burst Allowed · 1.4ms</text>
      <rect x="280" y="218" width="220" height="72" rx="8" fill="#1C1214" stroke="#F43F5E" />
      <text x="300" y="250" fill="#FB7185" font-size="14" font-weight="700" font-family="Consolas, monospace">429 / DROP SLOWLORIS</text>
      <text x="300" y="272" fill="#A1A19A" font-size="11" font-family="Consolas, monospace">ReadHeaderTimeout Guard</text>
      <text x="44" y="380" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">CONCURRENT GO ROUTINES   REAL-TIME HTTP TELEMETRY</text>`,
  },
  {
    slug: 'netsentinel',
    code: 'SYS-10 // NETWORK PROBE',
    title: 'NetSentinel',
    subtitle: 'Sonde TCP/IP Go · Variance Welford & Z-Score',
    repo: 'elm-as/NetSentinel',
    tags: ['Go', 'TCP/IP', 'PCAP', 'Welford Z-Score'],
    accent: '#38BDF8',
    secondary: '#E8552E',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">STREAMING WELFORD VARIANCE // Z-SCORE ANOMALY</text>
      <line x1="48" y1="150" x2="512" y2="150" stroke="#E8552E" stroke-opacity="0.45" stroke-dasharray="5 5" />
      <text x="404" y="140" fill="#FF7B52" font-size="11" font-family="Consolas, monospace">Z &gt; 3.0 THRESHOLD</text>
      <path d="M 48 290 L 92 284 L 130 296 L 170 278 L 210 288 L 250 280 L 284 114 L 316 286 L 360 282 L 404 294 L 452 276 L 504 286" fill="none" stroke="#38BDF8" stroke-width="3" />
      <circle cx="284" cy="114" r="9" fill="#E8552E" stroke="#FFFFFF" stroke-width="2" />
      <text x="302" y="118" fill="#FF7B52" font-size="12" font-weight="700" font-family="Consolas, monospace">SPIKE Z=+4.82</text>
      <text x="44" y="380" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">PASSIVE PCAP   O(1) MEMORY   ZERO STATIC SIGNATURES</text>`,
  },
  {
    slug: 'statrag',
    code: 'SYS-11 // AUDITED RAG',
    title: 'StatRAG',
    subtitle: 'pgvector + PostgreSQL RLS + Intervalles Bootstrap',
    repo: 'elm-as/StatRAG',
    tags: ['Python', 'PostgreSQL', 'pgvector', 'RLS'],
    accent: '#FF6B35',
    secondary: '#10B981',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">PGVECTOR COSINE CLUSTERS // POSTGRESQL RLS LOCK</text>
      <circle cx="158" cy="195" r="76" fill="#FF6B35" fill-opacity="0.1" stroke="#FF6B35" stroke-dasharray="4 4" />
      <circle cx="142" cy="176" r="5" fill="#FF7B52" /><circle cx="174" cy="196" r="5" fill="#FF7B52" /><circle cx="152" cy="218" r="5" fill="#FF7B52" />
      <text x="108" y="294" fill="#FF7B52" font-size="12" font-family="Consolas, monospace">TENANT_A (RLS)</text>
      <circle cx="386" cy="195" r="76" fill="#10B981" fill-opacity="0.1" stroke="#10B981" stroke-dasharray="4 4" />
      <circle cx="370" cy="182" r="5" fill="#34D399" /><circle cx="404" cy="204" r="5" fill="#34D399" /><circle cx="382" cy="220" r="5" fill="#34D399" />
      <text x="336" y="294" fill="#10B981" font-size="12" font-family="Consolas, monospace">TENANT_B (RLS)</text>
      <line x1="272" y1="100" x2="272" y2="310" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="2" />
      <rect x="112" y="332" width="320" height="26" rx="5" fill="#15151E" stroke="#2C2C38" />
      <rect x="164" y="336" width="210" height="18" rx="3" fill="#10B981" fill-opacity="0.35" />
      <text x="44" y="388" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">RECALL@5: 0.94 [0.91, 0.97]   ZERO CROSS-TENANT LEAK</text>`,
  },
  {
    slug: 'elmasguard',
    code: 'SYS-12 // CHARTER LINTER',
    title: 'ElmasGuard',
    subtitle: 'Linter CLI Go — Conformité Charte ELMAS.md',
    repo: 'elm-as/elmasguard',
    tags: ['Go', 'CLI', 'ELMAS.md', 'CI Gate'],
    accent: '#10B981',
    secondary: '#FF6B35',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">ELMAS.MD STATIC AUDIT MATRIX // GO CLI</text>
      <rect x="44" y="88" width="472" height="58" rx="8" fill="#121715" stroke="#10B981" stroke-opacity="0.45" />
      <text x="64" y="122" fill="#F5F5F0" font-size="14" font-family="Consolas, monospace">[PASS] FILE_LINES &lt;= 350        (max 331L)</text>
      <rect x="44" y="160" width="472" height="58" rx="8" fill="#121715" stroke="#10B981" stroke-opacity="0.45" />
      <text x="64" y="194" fill="#F5F5F0" font-size="14" font-family="Consolas, monospace">[PASS] NESTING_DEPTH &lt;= 3       (max 2)</text>
      <rect x="44" y="232" width="472" height="58" rx="8" fill="#121715" stroke="#10B981" stroke-opacity="0.45" />
      <text x="64" y="266" fill="#F5F5F0" font-size="14" font-family="Consolas, monospace">[PASS] PARAMS_PER_FN &lt;= 3       (verified)</text>
      <rect x="44" y="304" width="472" height="58" rx="8" fill="#121715" stroke="#FF6B35" stroke-opacity="0.55" />
      <text x="64" y="338" fill="#FF7B52" font-size="14" font-family="Consolas, monospace">[PASS] SECRETS_EXPOSED == 0     (clean)</text>`,
  },
  {
    slug: 'datascience-hub',
    code: 'SYS-13 // RESEARCH HUB',
    title: 'DataScience Hub',
    subtitle: 'Pneumonia · PCCF · ISML · GCMDL · GGVCF',
    repo: 'elm-as/DataScience (+5 repos)',
    tags: ['PyTorch', 'Grad-CAM', 'ResNet-18', 'Quant'],
    accent: '#FF6B35',
    secondary: '#38BDF8',
    schematic: () => {
      const cells = [];
      const opacities = [0.15, 0.35, 0.72, 0.45, 0.2, 0.4, 0.88, 0.95, 0.6, 0.25, 0.55, 0.82, 0.65, 0.3, 0.15, 0.22, 0.42, 0.35, 0.2, 0.12];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5; c++) {
          const op = opacities[r * 5 + c];
          cells.push(`<rect x="${316 + c * 36}" y="${110 + r * 36}" width="32" height="32" rx="4" fill="#FF6B35" fill-opacity="${op}" stroke="#262632" />`);
        }
      }
      return `
        <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
        <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">5-STUDY RESEARCH MATRIX &amp; GRAD-CAM HEATMAP</text>
        <rect x="44" y="96" width="244" height="44" rx="7" fill="#15151E" stroke="#FF6B35" /><text x="60" y="123" fill="#FFFFFF" font-size="12" font-family="Consolas, monospace">01 Pneumonia (ResNet-18)</text>
        <rect x="44" y="150" width="244" height="44" rx="7" fill="#15151E" stroke="#2D2D3B" /><text x="60" y="177" fill="#D4D2CE" font-size="12" font-family="Consolas, monospace">02 PCCF (Fraud S6E11)</text>
        <rect x="44" y="204" width="244" height="44" rx="7" fill="#15151E" stroke="#2D2D3B" /><text x="60" y="231" fill="#D4D2CE" font-size="12" font-family="Consolas, monospace">03 ISML (4,500 Students)</text>
        <rect x="44" y="258" width="244" height="44" rx="7" fill="#15151E" stroke="#2D2D3B" /><text x="60" y="285" fill="#D4D2CE" font-size="12" font-family="Consolas, monospace">04 GCMDL (1,000 Crypto)</text>
        <rect x="44" y="312" width="244" height="44" rx="7" fill="#15151E" stroke="#2D2D3B" /><text x="60" y="339" fill="#D4D2CE" font-size="12" font-family="Consolas, monospace">05 GGVCF (Quantitative)</text>
        ${cells.join('')}
        <text x="316" y="288" fill="#FF7B52" font-size="12" font-family="Consolas, monospace">Grad-CAM Activation</text>`;
    },
  },
  {
    slug: '4myheart',
    code: 'SYS-14 // GENERATIVE PHYSICS',
    title: '4myHeart',
    subtitle: 'Simulations Physiques Mathématiques · C & Python',
    repo: 'elm-as/4myHeart',
    tags: ['Python', 'C', 'Pygame', '9:16 Generative'],
    accent: '#FF6B35',
    secondary: '#FB7185',
    schematic: () => {
      const pts = [];
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * Math.PI * 2;
        const x = 280 + 8.2 * (16 * Math.pow(Math.sin(t), 3));
        const y = 212 - 8.2 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return `
        <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
        <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">PARAMETRIC CARDIOID &amp; PHASE-SPACE FIELD (9:16)</text>
        <ellipse cx="280" cy="220" rx="190" ry="110" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-dasharray="4 6" />
        <ellipse cx="280" cy="220" rx="140" ry="82" fill="none" stroke="#FF6B35" stroke-opacity="0.2" />
        <polygon points="${pts.join(' ')}" fill="#E8552E" fill-opacity="0.16" stroke="#FF7B52" stroke-width="2.6" />
        <text x="44" y="390" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">x=16sin^3(t)   C ACCELERATED SOLVER   2 GITHUB STARS</text>`;
    },
  },
  {
    slug: 'dayana-os',
    code: 'SYS-15 // SOVEREIGN DESKTOP',
    title: 'ElmasCore — DayanaOS',
    subtitle: 'Station de Travail macOS Web · React 19 + Supabase',
    repo: 'elm-as/ElmasCore',
    tags: ['React 19', 'TypeScript', 'Tailwind v4', 'Supabase'],
    accent: '#E8552E',
    secondary: '#10B981',
    schematic: () => `
      <rect x="20" y="24" width="520" height="392" rx="14" fill="#0D0D13" stroke="#262632" />
      <text x="44" y="58" fill="#7A7974" font-size="13" font-family="Consolas, monospace">DAYANAOS SAFE WORKSPACE // CLAMPED WINDOW GEOMETRY</text>
      <!-- Simulated Menu Bar -->
      <rect x="44" y="80" width="472" height="24" rx="5" fill="#171720" stroke="#2F2F3D" />
      <text x="58" y="96" fill="#FF7B52" font-size="11" font-weight="700" font-family="Consolas, monospace">DayanaOS   Projets   Labs   @elm-as</text>
      <!-- Simulated Clamped Window -->
      <rect x="74" y="118" width="412" height="214" rx="10" fill="#121219" stroke="#FF6B35" stroke-width="1.8" />
      <rect x="74" y="118" width="412" height="28" rx="10" fill="#1C1C26" />
      <circle cx="94" cy="132" r="4.5" fill="#FF5F56" />
      <circle cx="110" cy="132" r="4.5" fill="#FFBD2E" />
      <circle cx="126" cy="132" r="4.5" fill="#27C93F" />
      <text x="150" y="136" fill="#F5F5F0" font-size="11" font-family="Consolas, monospace">window.top &gt;= menuBar.bottom</text>
      <text x="100" y="218" fill="#10B981" font-size="13" font-family="Consolas, monospace">WorkspaceBounds Clamped (0 Overlap)</text>
      <text x="100" y="248" fill="#A1A19A" font-size="12" font-family="Consolas, monospace">window.bottom &lt;= dock.top</text>
      <!-- Simulated Dock -->
      <rect x="134" y="346" width="292" height="44" rx="12" fill="#171720" stroke="#2F2F3D" />
      <rect x="158" y="356" width="24" height="24" rx="6" fill="#FF6B35" />
      <rect x="194" y="356" width="24" height="24" rx="6" fill="#10B981" />
      <rect x="230" y="356" width="24" height="24" rx="6" fill="#F59E0B" />
      <rect x="266" y="356" width="24" height="24" rx="6" fill="#38BDF8" />
      <rect x="302" y="356" width="24" height="24" rx="6" fill="#27272A" />
      <rect x="338" y="356" width="24" height="24" rx="6" fill="#E8552E" />
      <rect x="374" y="356" width="24" height="24" rx="6" fill="#52524E" />`,
  },
];

function buildProjectPreviewSvg(project) {
  const tagsMarkup = project.tags
    .map((tag, i) => {
      const x = 56 + i * 132;
      return `
        <rect x="${x}" y="352" width="122" height="32" rx="7" fill="#14141C" stroke="#2B2B38" />
        <text x="${x + 61}" y="372" text-anchor="middle" fill="#D4D2CE" font-size="12" font-weight="600" font-family="Consolas, monospace">${escapeXml(tag)}</text>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="540" viewBox="0 0 1260 540">
  <defs>
    <linearGradient id="card-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0C0C11" />
      <stop offset="100%" stop-color="#07070A" />
    </linearGradient>
    <radialGradient id="card-glow" cx="76%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${project.accent}" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#09090C" stop-opacity="0" />
    </radialGradient>
    <pattern id="p-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="1" />
    </pattern>
  </defs>
  <rect width="1260" height="540" fill="url(#card-bg)" />
  <rect width="1260" height="540" fill="url(#p-grid)" />
  <rect width="1260" height="540" fill="url(#card-glow)" />
  <rect x="18" y="18" width="1224" height="504" rx="20" fill="none" stroke="#24242F" stroke-width="1.5" />
  <!-- Left Dossier Column -->
  <rect x="56" y="64" width="6" height="24" rx="2" fill="${project.accent}" />
  <text x="74" y="82" fill="${project.accent}" font-size="14" font-weight="700" letter-spacing="2.5" font-family="Consolas, monospace">${escapeXml(project.code)}</text>
  <text x="56" y="168" fill="#FFFFFF" font-size="52" font-weight="800" font-family="Segoe UI, Arial, sans-serif">${escapeXml(project.title)}</text>
  <text x="56" y="214" fill="#A1A19A" font-size="20" font-family="Segoe UI, Arial, sans-serif">${escapeXml(project.subtitle)}</text>
  <rect x="56" y="256" width="420" height="44" rx="10" fill="#121218" stroke="#262632" />
  <circle cx="78" cy="278" r="5" fill="${project.secondary}" />
  <text x="96" y="283" fill="#F5F5F0" font-size="14" font-weight="600" font-family="Consolas, monospace">${escapeXml(project.repo)}</text>
  ${tagsMarkup}
  <text x="56" y="458" fill="#6B6B66" font-size="12" letter-spacing="2" font-family="Consolas, monospace">ELMASCORE // FROM DATA TO SYSTEMS</text>
  <!-- Right Technical Schematic -->
  <g transform="translate(664, 50)">
    ${project.schematic()}
  </g>
</svg>`;
}

async function main() {
  ensureDir('public/wallpapers');
  ensureDir('public/branding');
  ensureDir('public/projects');

  const desktopPng = renderSvgToPng(buildDesktopWallpaperSvg(), 1920, '#09090C');
  writeFileSync(resolve(ROOT, 'public/wallpapers/dayana-obsidian.png'), desktopPng);
  console.log(`[assets] Generated public/wallpapers/dayana-obsidian.png (${(desktopPng.length / 1024).toFixed(1)} KB)`);

  const lockscreenPng = renderSvgToPng(buildLockscreenWallpaperSvg(), 1920, '#09090C');
  writeFileSync(resolve(ROOT, 'public/wallpapers/dayana-lockscreen.png'), lockscreenPng);
  console.log(`[assets] Generated public/wallpapers/dayana-lockscreen.png (${(lockscreenPng.length / 1024).toFixed(1)} KB)`);

  await generateAvatarPng();

  for (const project of PROJECTS) {
    const svg = buildProjectPreviewSvg(project);
    const png = renderSvgToPng(svg, 1260, '#09090C');
    const outPath = resolve(ROOT, `public/projects/${project.slug}.png`);
    writeFileSync(outPath, png);
    console.log(`[assets] Generated public/projects/${project.slug}.png (${(png.length / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error('[assets] Asset generation failed:', err);
  process.exit(1);
});
