import type { ReactNode } from 'react';

/** Общие градиенты — подключаются один раз в layout и используются всеми SVG через url(#...). */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".32" stopColor="#d6d9e2" />
          <stop offset=".49" stopColor="#737785" />
          <stop offset=".53" stopColor="#c3c6d1" />
          <stop offset=".8" stopColor="#f2f3f7" />
          <stop offset="1" stopColor="#9a9eab" />
        </linearGradient>
        <linearGradient id="g-chrome-d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eceef3" />
          <stop offset=".5" stopColor="#8b8f9c" />
          <stop offset="1" stopColor="#d3d6df" />
        </linearGradient>
        <linearGradient id="g-violet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b79bff" />
          <stop offset="1" stopColor="#5b21b6" />
        </linearGradient>
        <linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9b6ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#c9b6ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="g-beam-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7caff" stopOpacity=".5" />
          <stop offset="1" stopColor="#d7caff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const INK = '#0c0c0f';
const LINE = '#3a3a46';

function star(cx: number, cy: number, r1: number, r2: number, n: number) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/* ------------------------------ ЛОГОТИП ------------------------------ */

export function Logo({ className = '', title = 'AFD' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 280 120" className={className} role="img" aria-label={title}>
      {/* A */}
      <path fillRule="evenodd" fill="url(#g-chrome)" d="M6 104 52 12h26l46 92h-27l-8-18H41l-8 18Zm43-38h26L62 38Z" />
      {/* F */}
      <path fill="url(#g-chrome)" d="M132 12h64v22h-38v14h32v21h-32v35h-26Z" />
      {/* D */}
      <path fillRule="evenodd" fill="url(#g-chrome)" d="M206 12h32q42 0 42 46t-42 46h-32Zm26 22v48h6q16 0 16-24t-16-24Z" />
      {/* фиолетовая планка — «печать» награды */}
      <path fill="url(#g-violet)" d="M6 112h274v6H6Z" />
    </svg>
  );
}

/* ------------------------------ ТРОФЕЙ ------------------------------ */

export function Trophy({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 440" className={className} role="img" aria-label="Кубок AFD Премии">
      {/* лучи прожекторов */}
      <g className="animate-beam">
        <polygon points="150,0 210,0 340,380 20,380" fill="url(#g-beam-v)" opacity=".55" />
      </g>
      <ellipse cx="180" cy="404" rx="130" ry="14" fill="#000" opacity=".5" />
      <g>
        {/* ручки */}
        <path d="M96 96 H62 Q40 96 44 124 Q52 176 108 190" fill="none" stroke="url(#g-chrome)" strokeWidth="14" strokeLinecap="round" />
        <path d="M264 96 H298 Q320 96 316 124 Q308 176 252 190" fill="none" stroke="url(#g-chrome)" strokeWidth="14" strokeLinecap="round" />
        {/* чаша */}
        <path d="M88 72 H272 V140 Q272 232 180 252 Q88 232 88 140 Z" fill="url(#g-chrome)" />
        <path d="M88 72 H272" stroke="#fff" strokeWidth="3" />
        <path d="M108 86 H134 V150 Q134 206 112 190 Q108 150 108 86Z" fill="#fff" opacity=".55" />
        {/* пояс и монограмма */}
        <path d="M88 118 H272 V132 H88Z" fill="url(#g-violet)" />
        <path fillRule="evenodd" fill={INK} opacity=".85" d="M146 206 168 160h8l22 46h-9l-4-9h-24l-4 9Zm18-17h14l-7-16Z" transform="translate(-8 -6) scale(1.1) translate(-12 10)" />
        {/* ножка */}
        <path d="M168 250 H192 L196 318 H164Z" fill="url(#g-chrome-d)" />
        <rect x="150" y="310" width="60" height="16" rx="3" fill="url(#g-chrome)" />
        {/* постамент */}
        <path d="M110 326 H250 L262 376 H98Z" fill="url(#g-chrome-d)" />
        <rect x="90" y="376" width="180" height="26" rx="3" fill="url(#g-violet)" />
        <rect x="90" y="376" width="180" height="3" fill="#d9ccff" />
        <rect x="140" y="342" width="80" height="22" rx="2" fill={INK} opacity=".8" />
        <rect x="150" y="350" width="60" height="3" fill="#c9ccd6" opacity=".7" />
        <rect x="160" y="357" width="40" height="3" fill="#8b8e9b" opacity=".7" />
        {/* звезда над кубком */}
        <polygon points={star(180, 38, 20, 8, 5)} fill="url(#g-chrome)" />
      </g>
    </svg>
  );
}

/* ----------------------- ИЛЛЮСТРАЦИИ НОМИНАЦИЙ ----------------------- */
/* Единый язык: хром + один фиолетовый акцент, холст 240×240, тонкая тёмная обводка. */

const stroke = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const };

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" focusable="false">
      <circle cx="120" cy="120" r="108" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="2 7" />
      {children}
    </svg>
  );
}

const King = () => (
  <Frame>
    <path d="M52 140 40 72l42 30 38-48 38 48 42-30-12 68Z" fill="url(#g-chrome)" {...stroke} />
    <path d="M52 140h136v22H52Z" fill="url(#g-violet)" {...stroke} />
    {[40, 120, 200].map((x, i) => (
      <circle key={x} cx={x} cy={i === 1 ? 50 : 68} r="8" fill="url(#g-violet)" {...stroke} />
    ))}
    {[80, 120, 160].map((x) => (
      <path key={x} d={`M${x} 144 ${x + 6} 151 ${x} 158 ${x - 6} 151Z`} fill="#efe8ff" />
    ))}
    <path d="M84 172h72l-8 32H92Z" fill="url(#g-chrome-d)" {...stroke} />
    <rect x="72" y="204" width="96" height="14" rx="3" fill="url(#g-chrome)" {...stroke} />
    <path d="M80 70l22 26M150 96l22-26" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
  </Frame>
);

const Zavoz = () => (
  <Frame>
    <polygon points={star(124, 118, 92, 52, 12)} fill="url(#g-violet)" {...stroke} />
    <polygon points={star(124, 118, 64, 40, 12)} fill="#1b1b21" opacity=".55" />
    <path d="M138 34 84 128h34l-14 78 70-100h-36Z" fill="url(#g-chrome)" {...stroke} />
    <path d="M20 96h40M10 120h52M24 144h38" stroke="#c9ccd6" strokeWidth="5" strokeLinecap="round" opacity=".8" />
    <path d="M200 40l6-14 6 14 14 6-14 6-6 14-6-14-14-6Z" fill="#fff" />
  </Frame>
);

const Pair = () => (
  <Frame>
    <circle cx="94" cy="120" r="52" fill="none" stroke={INK} strokeWidth="26" />
    <circle cx="146" cy="120" r="52" fill="none" stroke={INK} strokeWidth="26" />
    <circle cx="146" cy="120" r="52" fill="none" stroke="url(#g-violet)" strokeWidth="18" />
    <circle cx="94" cy="120" r="52" fill="none" stroke="url(#g-chrome)" strokeWidth="18" />
    {/* нижнее пересечение: фиолетовое кольцо поверх хромового — «переплетение» */}
    <path d="M141 171.9A52 52 0 0 1 106 153" fill="none" stroke={INK} strokeWidth="22" />
    <path d="M141 171.9A52 52 0 0 1 106 153" fill="none" stroke="url(#g-violet)" strokeWidth="18" />
    <path d="M120 22v14M114 29h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </Frame>
);

const MemeMan = () => (
  <Frame>
    <g opacity=".9">
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={158 + (i % 6) * 12 + ((Math.floor(i / 6) % 2) * 6)} cy={28 + Math.floor(i / 6) * 12} r={Math.max(0.8, 3.4 - Math.floor(i / 6) * 0.6)} fill="#8b5cf6" />
      ))}
    </g>
    <path d="M56 64Q120 32 184 64 196 146 120 208 44 146 56 64Z" fill="url(#g-chrome)" {...stroke} />
    <path d="M76 102q16-18 38 0-20 12-38 0ZM126 102q22-18 38 0-18 12-38 0Z" fill={INK} />
    <path d="M78 98q14-8 30 0M130 98q14-8 30 0" stroke="url(#g-violet)" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M72 138q48 56 96 0-48 18-96 0Z" fill={INK} />
    <path d="M92 150h56" stroke="#fff" strokeWidth="4" opacity=".8" />
    <circle cx="74" cy="124" r="7" fill="#8b5cf6" opacity=".7" />
    <circle cx="166" cy="124" r="7" fill="#8b5cf6" opacity=".7" />
    <path d="M24 164h58a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H48l-14 14 2-14H24a6 6 0 0 1-6-6v-22a6 6 0 0 1 6-6Z" fill="#f4f5f8" {...stroke} />
    <text x="53" y="190" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK} style={{ fontFamily: 'var(--font-display)' }}>ХА!</text>
  </Frame>
);

const Activist = () => (
  <Frame>
    <polygon points="62,118 236,28 236,208" fill="url(#g-beam)" />
    <path d="M30 98h20v40H30Z" fill="url(#g-chrome-d)" {...stroke} />
    <path d="M50 100 124 62v112l-74-36Z" fill="url(#g-chrome)" {...stroke} />
    <ellipse cx="124" cy="118" rx="13" ry="56" fill="url(#g-violet)" {...stroke} />
    <path d="M64 140l12 44h18l-8-38" fill="url(#g-chrome-d)" {...stroke} />
    <path d="M160 86q24 32 0 64M180 70q38 48 0 96M200 56q50 62 0 124" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
  </Frame>
);

const Meme = () => (
  <Frame>
    <rect x="34" y="40" width="172" height="160" rx="6" fill="#1b1b21" stroke="url(#g-chrome)" strokeWidth="6" />
    <rect x="48" y="52" width="144" height="22" fill="#f4f5f8" />
    <rect x="58" y="60" width="96" height="6" fill={INK} />
    <rect x="48" y="166" width="144" height="22" fill="#f4f5f8" />
    <rect x="70" y="174" width="100" height="6" fill={INK} />
    <circle cx="120" cy="120" r="38" fill="url(#g-violet)" {...stroke} />
    <path d="M96 108l16 8-16 8M144 108l-16 8 16 8" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M100 136q20 24 40 0Z" fill={INK} />
    <path d="M88 124q-8 10 0 18q8-8 0-18ZM152 124q-8 10 0 18q8-8 0-18Z" fill="#9ad8ff" />
    <text x="196" y="52" fontSize="44" fontWeight="700" fill="#c9ccd6" style={{ fontFamily: 'var(--font-display)' }} transform="rotate(14 196 52)">?!</text>
    <polygon points={star(38, 196, 12, 5, 4)} fill="#8b5cf6" />
  </Frame>
);

const Afk = () => (
  <Frame>
    <circle cx="116" cy="112" r="76" fill="#1b1b21" stroke="url(#g-chrome)" strokeWidth="12" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={116 + 62 * Math.sin(a)} y1={112 - 62 * Math.cos(a)} x2={116 + 54 * Math.sin(a)} y2={112 - 54 * Math.cos(a)} stroke="#c9ccd6" strokeWidth={i % 3 ? 2 : 4} />;
    })}
    <path d="M116 112V68M116 112l30 18" stroke="#f4f5f8" strokeWidth="6" strokeLinecap="round" />
    <circle cx="116" cy="112" r="7" fill="url(#g-violet)" />
    <circle cx="176" cy="172" r="40" fill="url(#g-violet)" {...stroke} />
    <rect x="160" y="152" width="12" height="40" rx="3" fill="url(#g-chrome)" />
    <rect x="180" y="152" width="12" height="40" rx="3" fill="url(#g-chrome)" />
    <path d="M30 48h20l-20 18h20M58 30h14l-14 12h14" fill="none" stroke="#8b8e9b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </Frame>
);

const Discord = () => (
  <Frame>
    <path d="M52 140v-26a68 68 0 0 1 136 0v26" fill="none" stroke={INK} strokeWidth="20" strokeLinecap="round" />
    <path d="M52 140v-26a68 68 0 0 1 136 0v26" fill="none" stroke="url(#g-chrome)" strokeWidth="13" strokeLinecap="round" />
    <rect x="38" y="128" width="36" height="66" rx="12" fill="url(#g-violet)" {...stroke} />
    <rect x="166" y="128" width="36" height="66" rx="12" fill="url(#g-violet)" {...stroke} />
    <rect x="44" y="138" width="10" height="46" rx="5" fill="#fff" opacity=".35" />
    {[44, 68, 92, 60, 36, 56].map((h, i) => (
      <rect key={i} x={88 + i * 12} y={150 - h / 2 + 10} width="7" height={h} rx="3.5" fill={i % 2 ? 'url(#g-chrome)' : 'url(#g-violet)'} />
    ))}
    <path d="M170 56q12 4 14 18M178 44q22 8 26 34" fill="none" stroke="#c9ccd6" strokeWidth="4" strokeLinecap="round" />
  </Frame>
);

const Dota = () => (
  <Frame>
    <path d="M120 28 188 52v62q0 52-68 90-68-38-68-90V52Z" fill="url(#g-chrome)" {...stroke} />
    <path d="M120 44 172 62v52q0 38-52 70-52-32-52-70V62Z" fill="#1b1b21" />
    <path d="M120 44 172 62v52q0 38-52 70Z" fill="#8b5cf6" opacity=".22" />
    <path d="M78 82 162 166M162 82 78 166" stroke={INK} strokeWidth="14" strokeLinecap="round" />
    <path d="M78 82 162 166M162 82 78 166" stroke="url(#g-chrome)" strokeWidth="8" strokeLinecap="round" />
    <path d="M70 74 86 90M170 74 154 90" stroke="url(#g-violet)" strokeWidth="10" strokeLinecap="round" />
    <polygon points="120,100 144,114 144,142 120,156 96,142 96,114" fill="url(#g-violet)" {...stroke} />
    <path d="M120 100v56M96 114l48 28M144 114l-48 28" stroke="#efe8ff" strokeWidth="1.5" opacity=".6" />
    <polygon points={star(200, 206, 14, 6, 4)} fill="#fff" opacity=".9" />
  </Frame>
);

const Project = () => (
  <Frame>
    <polygon points={star(120, 124, 84, 68, 10)} fill="url(#g-chrome)" {...stroke} />
    <circle cx="120" cy="124" r="50" fill="#1b1b21" {...stroke} />
    <circle cx="120" cy="124" r="36" fill="none" stroke="url(#g-violet)" strokeWidth="10" />
    <path d="M104 126l12 12 22-28" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M120 22v22" stroke="#c9ccd6" strokeWidth="4" strokeLinecap="round" />
    <path d="M120 22h34l-8 9 8 9h-34Z" fill="url(#g-violet)" {...stroke} />
    <rect x="86" y="214" width="68" height="10" rx="3" fill="url(#g-chrome)" {...stroke} />
  </Frame>
);

export const NOMINATION_ART: Record<string, () => ReactNode> = {
  king: King,
  zavoz: Zavoz,
  pair: Pair,
  mememan: MemeMan,
  activist: Activist,
  meme: Meme,
  afk: Afk,
  discord: Discord,
  dota: Dota,
  project: Project,
};

export function NominationArt({ id, className = '' }: { id: string; className?: string }) {
  const Art = NOMINATION_ART[id] ?? King;
  return (
    <div className={className}>
      <Art />
    </div>
  );
}

/* ------------------------- ЗАГЛУШКА ВМЕСТО ФОТО ------------------------- */

export function Placeholder({ name, kind }: { name: string; kind: string }) {
  const initials = kind === 'pair' ? '&' : kind === 'meme' ? '#' : kind === 'event' ? '✦' : name.trim().slice(0, 1).toUpperCase();
  return (
    <div className="grain absolute inset-0 flex items-center justify-center bg-[#16161b]">
      <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <circle cx="100" cy="98" r="38" fill="none" stroke={LINE} strokeWidth="2" />
        <path d="M30 250q0-70 70-70t70 70" fill="none" stroke={LINE} strokeWidth="2" />
      </svg>
      <span className="chrome-text relative font-display text-6xl font-semibold" style={{ marginTop: '-10%' }}>
        {initials}
      </span>
      <span className="absolute bottom-3 left-0 right-0 text-center text-[10px] font-medium uppercase tracking-[.28em] text-mute">фото скоро</span>
    </div>
  );
}
