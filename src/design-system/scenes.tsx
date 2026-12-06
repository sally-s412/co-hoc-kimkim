/**
 * Bộ minh hoạ "Nếp Việt" v2 — một phong cách thống nhất: mảng màu khắc gỗ, nét mực mảnh,
 * ánh sáng buổi sớm từ phía trái, bóng đổ bằng mực loãng. Bối cảnh hư cấu, không mô phỏng di tích có thật.
 * Mỗi hoạt động có một bố cục riêng: sân đình (Hôm nay), hiên gỗ (Hiểu mình), ao sen (Ngẫm việc),
 * cổng làng & đồng (Chọn ngày), khay trà đôi (Tương hợp).
 */
import { useId, type SVGProps } from 'react'

const INK = '#3a3029'
const P = {
  paper: '#f2e7d3', haze: '#e9dcc3', sky: '#efe2c9', sun: '#e3a98e',
  hill1: '#cfd6c1', hill2: '#b7c3a6', hill3: '#9fb08f',
  roof: '#8a4535', roofDark: '#6c3328', wall: '#e2cfab', wood: '#7a5236', woodDark: '#5c3c27', woodLight: '#a77a52',
  brick: '#c98a6b', brickLine: '#a96a4f', stone: '#d8cbb3',
  leaf1: '#45624c', leaf2: '#587a5a', leaf3: '#6e8f69', trunk: '#6a5141',
  water: '#8fae9f', waterDark: '#6f9282', lotus: '#e6ac9c', lotusDeep: '#d38c7a', pad: '#5f8a69',
  son: '#963e34', gold: '#b88a49', rice: '#a9b56f', riceDark: '#8d9a57',
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-grain`} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="1.2" cy="1.4" r=".55" fill="#c9b48f" opacity=".35" />
        <circle cx="4.6" cy="4.8" r=".45" fill="#c9b48f" opacity=".28" />
        <circle cx="5.8" cy="1.6" r=".3" fill="#fff" opacity=".35" />
      </pattern>
      <pattern id={`${id}-tiles`} width="12" height="7" patternUnits="userSpaceOnUse">
        <rect width="12" height="7" fill={P.roof} />
        <path d="M0 7 Q6 2.2 12 7" fill="none" stroke={P.roofDark} strokeWidth="1.1" />
      </pattern>
      <pattern id={`${id}-bricks`} width="30" height="13" patternUnits="userSpaceOnUse">
        <rect width="30" height="13" fill={P.brick} />
        <path d="M0 .5H30M0 6.5H30M8 0V6.5M23 6.5V13" stroke={P.brickLine} strokeWidth=".9" />
      </pattern>
      <pattern id={`${id}-lattice`} width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="#6e4a31" />
        <rect x="2" y="2" width="12" height="12" fill="#3f2a1d" />
        <path d="M2 8H14M8 2V14" stroke="#6e4a31" strokeWidth="1.6" />
      </pattern>
      <linearGradient id={`${id}-skyg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f3e8d4" />
        <stop offset="1" stopColor={P.haze} />
      </linearGradient>
      <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={P.water} />
        <stop offset="1" stopColor={P.waterDark} />
      </linearGradient>
      <radialGradient id={`${id}-light`} cx=".18" cy=".1" r=".9">
        <stop offset="0" stopColor="#fff6e2" stopOpacity=".55" />
        <stop offset=".6" stopColor="#fff6e2" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

/** Mái đình hai tầng, đầu đao cong nhẹ. */
function Roof({ x, y, w, h, id }: { x: number; y: number; w: number; h: number; id: string }) {
  const cx = x + w / 2
  return (
    <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
      <path d={`M${x} ${y + h} Q${x + w * 0.08} ${y + h * 0.82} ${x + w * 0.14} ${y + h * 0.5} L${x + w * 0.86} ${y + h * 0.5} Q${x + w * 0.92} ${y + h * 0.82} ${x + w} ${y + h} Q${x + w * 0.97} ${y + h * 0.7} ${x + w * 0.96} ${y + h * 0.66} L${cx} ${y} L${x + w * 0.04} ${y + h * 0.66} Q${x + w * 0.03} ${y + h * 0.7} ${x} ${y + h}Z`} fill={`url(#${id}-tiles)`} />
      <path d={`M${x} ${y + h} q-${w * 0.03} -${h * 0.08} -${w * 0.035} -${h * 0.32} M${x + w} ${y + h} q${w * 0.03} -${h * 0.08} ${w * 0.035} -${h * 0.32}`} fill="none" strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${x + w * 0.04} ${y + h * 0.66} L${x + w * 0.96} ${y + h * 0.66}`} fill="none" stroke={P.roofDark} strokeWidth="1" opacity=".7" />
    </g>
  )
}

function Banyan({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={1.3 / s}>
      <path d="M-14 160 C-18 110 -6 70 -10 20 L12 20 C8 70 20 110 18 160Z" fill={P.trunk} />
      <g fill="none" stroke={P.trunk} strokeWidth={2 / s} opacity=".9">
        <path d="M-8 30 C-30 70 -26 120 -34 160" />
        <path d="M14 28 C36 70 30 118 40 160" />
        <path d="M-40 10 C-50 60 -46 120 -54 160" opacity=".6" />
        <path d="M44 6 C56 60 50 118 60 160" opacity=".6" />
      </g>
      <ellipse cx="0" cy="-18" rx="128" ry="62" fill={P.leaf1} />
      <ellipse cx="-62" cy="-44" rx="64" ry="40" fill={P.leaf2} />
      <ellipse cx="58" cy="-48" rx="70" ry="42" fill={P.leaf2} />
      <ellipse cx="0" cy="-72" rx="62" ry="36" fill={P.leaf3} />
      <g stroke="none" fill="#fff4dc" opacity=".22">
        <ellipse cx="-74" cy="-60" rx="30" ry="12" />
        <ellipse cx="-14" cy="-88" rx="28" ry="10" />
      </g>
      <g stroke="none" fill={INK} opacity=".16">
        <ellipse cx="30" cy="10" rx="80" ry="20" />
      </g>
    </g>
  )
}

function Lotus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={1.1 / s}>
      <path d="M0 0 v18" stroke={P.leaf1} strokeWidth={1.6 / s} />
      <path d="M0 0 q-7 -14 0 -26 q7 12 0 26z" fill={P.lotus} />
      <path d="M-1 1 q-12 -6 -10 -20 q8 6 11 20z M1 1 q12 -6 10 -20 q-8 6 -11 20z" fill={P.lotusDeep} />
    </g>
  )
}

function Grain({ id, w, h }: { id: string; w: number; h: number }) {
  return (
    <>
      <rect width={w} height={h} fill={`url(#${id}-light)`} />
      <rect width={w} height={h} fill={`url(#${id}-grain)`} />
    </>
  )
}

function Stamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity=".9">
      <rect width="34" height="34" rx="4" fill={P.son} />
      <rect x="3.5" y="3.5" width="27" height="27" rx="2" fill="none" stroke="#f6eadb" strokeWidth="1.1" />
      <text x="17" y="15" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="9" fontWeight="700" fill="#f6eadb">KIM</text>
      <text x="17" y="26" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="9" fontWeight="700" fill="#f6eadb">KIM</text>
    </g>
  )
}

type SceneProps = SVGProps<SVGSVGElement> & { title?: string }

/** Hôm nay — sân đình buổi sớm: cây đa che bóng, đình hai tầng mái, ao sen, sân gạch phối cảnh. */
export function CourtyardScene({ title = 'Sân đình làng buổi sớm: cây đa, mái đình, ao sen và sân gạch', ...props }: SceneProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 1200 520" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" {...props}>
      <Defs id={id} />
      <rect width="1200" height="520" fill={`url(#${id}-skyg)`} />
      <circle cx="250" cy="120" r="70" fill={P.sun} opacity=".35" />
      <circle cx="250" cy="120" r="44" fill={P.sun} opacity=".55" />
      {/* đồi xa — nhạt dần theo khoảng cách */}
      <path d="M0 250 C160 200 300 222 450 205 C620 186 760 214 900 196 C1020 182 1110 200 1200 190 V320 H0Z" fill={P.hill1} />
      <path d="M0 282 C180 248 340 268 520 254 C720 238 880 266 1200 246 V340 H0Z" fill={P.hill2} />
      {/* rặng tre */}
      <g fill={P.hill3}>
        {[40, 70, 98, 128, 1000, 1030, 1062, 1096, 1130, 1164].map((x, i) => (
          <path key={x} d={`M${x} 300 q-7 -${58 + (i % 3) * 10} 5 -${112 + (i % 4) * 8} q11 ${54 + (i % 2) * 6} 7 ${112 + (i % 4) * 8}z`} opacity={0.7 + (i % 3) * 0.1} />
        ))}
      </g>
      {/* đình */}
      <g>
        <rect x="430" y="300" width="420" height="22" fill={P.stone} stroke={INK} strokeWidth="1.3" />
        <rect x="452" y="236" width="376" height="66" fill={P.wall} stroke={INK} strokeWidth="1.3" />
        <g stroke={INK} strokeWidth="1.3">
          {[478, 532, 586, 694, 748, 802].map((x) => <rect key={x} x={x - 5} y="238" width="10" height="64" fill={P.wood} />)}
        </g>
        <rect x="612" y="252" width="56" height="50" fill={`url(#${id}-lattice)`} stroke={INK} strokeWidth="1.3" />
        <rect x="452" y="236" width="376" height="10" fill={INK} opacity=".18" />
        <Roof x={394} y={176} w={492} h={66} id={id} />
        <rect x="560" y="164" width="160" height="24" fill={P.wall} stroke={INK} strokeWidth="1.3" />
        <Roof x={520} y={118} w={240} h={52} id={id} />
        <circle cx="640" cy="112" r="6" fill={P.gold} stroke={INK} strokeWidth="1.2" />
        <path d="M612 108 q14 -14 28 0 q14 -14 28 0" fill="none" stroke={INK} strokeWidth="1.4" />
        {/* bậc đá */}
        <path d="M600 322 h80 l10 12 h-100z M590 334 h100 l10 12 h-120z" fill={P.stone} stroke={INK} strokeWidth="1.2" />
      </g>
      {/* sân gạch phối cảnh */}
      <path d="M250 520 L560 346 L720 346 L1030 520Z" fill={`url(#${id}-bricks)`} />
      <path d="M250 520 L560 346 L720 346 L1030 520" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M0 520 L250 520 L560 346 L0 346Z" fill="#d9c9a6" />
      <path d="M1200 520 L1030 520 L720 346 L1200 346Z" fill="#d9c9a6" />
      {/* bóng cây đa đổ chéo lên sân (nắng từ trái) */}
      <path d="M150 400 C300 390 470 420 560 470 C520 500 380 520 260 520 C200 500 160 450 150 400Z" fill={INK} opacity=".14" />
      {/* ao sen bên phải với bóng phản chiếu */}
      <path d="M820 520 C840 450 990 420 1200 430 V520Z" fill={`url(#${id}-water)`} stroke={INK} strokeWidth="1.3" />
      <path d="M900 470 h80 M940 486 h120 M1000 456 h60" stroke="#fff" strokeWidth="1.4" opacity=".35" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="1">
        <ellipse cx="930" cy="496" rx="26" ry="7" fill={P.pad} />
        <ellipse cx="1030" cy="470" rx="30" ry="8" fill={P.pad} />
        <ellipse cx="1120" cy="500" rx="24" ry="7" fill={P.pad} />
      </g>
      <Lotus x={1010} y={462} s={1.2} />
      <Lotus x={1140} y={490} s={0.9} />
      {/* cây đa tiền cảnh trái */}
      <Banyan x={210} y={300} s={1.35} />
      {/* đèn lồng treo ở hiên */}
      <g stroke={INK} strokeWidth="1.1">
        <path d="M512 246 v14 M768 246 v14" />
        <ellipse cx="512" cy="270" rx="9" ry="11" fill={P.son} />
        <ellipse cx="768" cy="270" rx="9" ry="11" fill={P.son} />
      </g>
      <Grain id={id} w={1200} h={520} />
    </svg>
  )
}

/** Hiểu mình — dưới hiên gỗ: cột gỗ, cửa bức bàn, bàn thấp với giấy dó, nghiên mực và con dấu; nắng đổ xiên. */
export function VerandaScene({ title = 'Hiên gỗ: bàn thấp với giấy dó, nghiên mực và con dấu son', ...props }: SceneProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 900 320" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" {...props}>
      <Defs id={id} />
      <rect width="900" height="320" fill="#e7d6b6" />
      {/* cửa bức bàn phía sau */}
      <rect x="120" y="24" width="660" height="196" fill={`url(#${id}-lattice)`} stroke={INK} strokeWidth="1.3" />
      {[285, 450, 615].map((x) => <rect key={x} x={x - 4} y="24" width="8" height="196" fill={P.woodDark} />)}
      <rect x="120" y="24" width="660" height="18" fill={P.woodDark} />
      {/* khe nắng ngoài cửa: lá đa */}
      <g opacity=".85">
        <ellipse cx="840" cy="40" rx="80" ry="46" fill={P.leaf2} />
        <ellipse cx="880" cy="96" rx="60" ry="34" fill={P.leaf1} />
      </g>
      {/* sàn gỗ */}
      <path d="M0 220 H900 V320 H0Z" fill={P.woodLight} />
      <g stroke={P.wood} strokeWidth="1" opacity=".55">
        {[236, 256, 280, 308].map((y) => <path key={y} d={`M0 ${y} H900`} />)}
      </g>
      {/* vệt nắng xiên */}
      <path d="M150 220 L330 220 L400 320 L190 320Z M420 220 L560 220 L640 320 L470 320Z" fill="#fff2d6" opacity=".35" />
      {/* cột gỗ tiền cảnh */}
      <g stroke={INK} strokeWidth="1.3">
        <rect x="40" y="0" width="34" height="320" fill={P.wood} />
        <rect x="826" y="0" width="34" height="320" fill={P.wood} />
        <rect x="40" y="0" width="12" height="320" fill="#fff" opacity=".1" stroke="none" />
        <rect x="30" y="286" width="54" height="34" fill={P.stone} />
        <rect x="816" y="286" width="54" height="34" fill={P.stone} />
      </g>
      {/* bàn thấp */}
      <g stroke={INK} strokeWidth="1.3">
        <path d="M300 236 H620 L640 250 H280Z" fill={P.woodDark} />
        <rect x="300" y="250" width="12" height="44" fill={P.woodDark} />
        <rect x="608" y="250" width="12" height="44" fill={P.woodDark} />
        <ellipse cx="460" cy="300" rx="190" ry="10" fill={INK} opacity=".15" stroke="none" />
        {/* giấy dó */}
        <path d="M352 222 L520 214 L534 238 L362 246Z" fill="#f7eedc" />
        <g stroke="#7b6a58" strokeWidth=".8" opacity=".7">
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${378 + i * 34} ${222 - i * 1.5} l4 18`} />)}
        </g>
        {/* nghiên + bút */}
        <rect x="550" y="222" width="40" height="18" rx="3" fill="#4a4440" />
        <ellipse cx="570" cy="228" rx="12" ry="4" fill="#2c2724" />
        <path d="M330 232 L392 206" stroke={P.woodDark} strokeWidth="3" strokeLinecap="round" />
        {/* con dấu son */}
        <rect x="490" y="200" width="18" height="22" rx="2" fill={P.son} />
        <rect x="500" y="226" width="14" height="10" fill={P.son} opacity=".75" stroke="none" />
      </g>
      <Grain id={id} w={900} h={320} />
    </svg>
  )
}

/** Ngẫm việc — ao sen tĩnh: bậc đá, khay sơn mài với ba đồng xu, sợi khói hương mảnh. */
export function PondScene({ title = 'Ao sen tĩnh với bậc đá và khay ba đồng xu', ...props }: SceneProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 900 320" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" {...props}>
      <Defs id={id} />
      <rect width="900" height="320" fill={`url(#${id}-skyg)`} />
      <path d="M0 120 C200 96 380 110 520 100 C680 88 800 104 900 96 V170 H0Z" fill={P.hill1} />
      <path d="M0 150 C220 130 420 146 900 128 V190 H0Z" fill={P.hill2} />
      <rect y="160" width="900" height="160" fill={`url(#${id}-water)`} />
      <g stroke="#fff" strokeWidth="1.4" opacity=".3" strokeLinecap="round">
        <path d="M80 200 h120 M520 214 h140 M300 262 h90 M700 280 h120 M120 300 h70" />
      </g>
      {/* lá sen & hoa */}
      <g stroke={INK} strokeWidth="1">
        {[[90, 230, 40], [180, 280, 34], [640, 236, 44], [760, 266, 38], [840, 222, 30], [70, 300, 30]].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.28} fill={P.pad} />
            <path d={`M${x} ${y} l${r * 0.8} -${r * 0.12}`} stroke={P.leaf1} />
          </g>
        ))}
      </g>
      <Lotus x={110} y={222} s={1.4} />
      <Lotus x={780} y={258} s={1.6} />
      <Lotus x={660} y={226} s={1} />
      {/* bậc đá giữa ao */}
      <g stroke={INK} strokeWidth="1.3">
        <path d="M320 220 L580 220 L620 262 L280 262Z" fill={P.stone} />
        <path d="M280 262 L620 262 L620 276 L280 276Z" fill="#bcae95" />
        <path d="M300 286 C380 296 520 296 600 286" stroke="#fff" opacity=".25" fill="none" />
        {/* khay sơn mài */}
        <ellipse cx="450" cy="236" rx="96" ry="18" fill="#5a2620" />
        <ellipse cx="450" cy="232" rx="90" ry="15" fill="#7a3328" />
        {/* ba đồng xu */}
        {[400, 450, 500].map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={230 - (i === 1 ? 3 : 0)} rx="17" ry="6" fill={P.gold} />
            <rect x={x - 3.5} y={227.5 - (i === 1 ? 3 : 0)} width="7" height="4" fill="#5a2620" stroke="none" />
          </g>
        ))}
        {/* lư hương & khói */}
        <path d="M546 216 h22 l-3 12 h-16z" fill="#6c5a49" />
        <path d="M557 216 C552 190 566 170 556 140 C548 118 562 100 556 76" fill="none" stroke="#7c7066" strokeWidth="1.1" opacity=".6" />
      </g>
      <Grain id={id} w={900} h={320} />
    </svg>
  )
}

/** Chọn ngày — cổng làng mở ra cánh đồng lúa, con đường chạy về phía chân trời. */
export function GateScene({ title = 'Cổng làng nhìn ra cánh đồng lúa và con đường', ...props }: SceneProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 900 320" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" {...props}>
      <Defs id={id} />
      <rect width="900" height="320" fill={`url(#${id}-skyg)`} />
      <circle cx="650" cy="90" r="38" fill={P.sun} opacity=".45" />
      <path d="M0 150 C180 126 360 140 520 128 C700 116 800 132 900 124 V200 H0Z" fill={P.hill1} />
      {/* ruộng lúa */}
      <path d="M0 176 H900 V320 H0Z" fill={P.rice} />
      <g stroke={P.riceDark} strokeWidth="1.2" opacity=".8">
        {[190, 206, 226, 252, 286].map((y, i) => <path key={y} d={`M0 ${y} C300 ${y - 4 - i} 600 ${y + 4 + i} 900 ${y}`} fill="none" />)}
      </g>
      {/* con đường */}
      <path d="M470 176 C460 220 380 270 300 320 L560 320 C520 270 490 220 482 176Z" fill="#dcc7a1" stroke={INK} strokeWidth="1.1" />
      {/* cổng làng (khung trước) */}
      <g stroke={INK} strokeWidth="1.4">
        <rect x="150" y="70" width="70" height="250" fill={P.wall} />
        <rect x="680" y="70" width="70" height="250" fill={P.wall} />
        <rect x="150" y="70" width="18" height="250" fill="#fff" opacity=".12" stroke="none" />
        <rect x="680" y="70" width="70" height="250" fill={INK} opacity=".1" stroke="none" />
        <path d="M220 320 V170 Q450 40 680 170 V320" fill="none" />
        <rect x="220" y="70" width="460" height="54" fill={P.wall} />
        <rect x="360" y="82" width="180" height="32" fill="#f6ecd9" stroke={P.son} strokeWidth="1.6" />
        <text x="450" y="104" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="17" fontWeight="700" fill={P.son} stroke="none">Lịch làng</text>
        <Roof x={110} y={22} w={680} h={54} id={id} />
      </g>
      <Grain id={id} w={900} h={320} />
    </svg>
  )
}

/** Tương hợp — khay trà đôi dưới bóng đa: hai chén, một ấm, hai bóng đổ gặp nhau. */
export function PairScene({ title = 'Khay trà với hai chén dưới bóng cây đa', ...props }: SceneProps) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 900 320" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" {...props}>
      <Defs id={id} />
      <rect width="900" height="320" fill="#ead9b8" />
      <rect y="0" width="900" height="120" fill={P.leaf1} />
      <g>
        {[60, 200, 340, 480, 620, 760, 880].map((x, i) => <ellipse key={x} cx={x} cy={100 + (i % 2) * 18} rx="110" ry="46" fill={i % 2 ? P.leaf2 : P.leaf3} />)}
      </g>
      <g fill="#fff4dc" opacity=".25">
        {[140, 300, 520, 700].map((x, i) => <ellipse key={x} cx={x} cy={214 + (i % 2) * 30} rx="40" ry="10" />)}
      </g>
      {/* chiếu cói */}
      <path d="M90 196 H810 L860 320 H40Z" fill="#d8c08e" stroke={INK} strokeWidth="1.2" />
      <g stroke="#b99f6c" strokeWidth="1" opacity=".7">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${100 + i * 60} 196 L${60 + i * 66} 320`} />)}
      </g>
      {/* khay */}
      <g stroke={INK} strokeWidth="1.3">
        <ellipse cx="450" cy="272" rx="230" ry="26" fill={INK} opacity=".14" stroke="none" />
        <path d="M250 240 H650 L670 262 H230Z" fill="#7a3328" />
        <path d="M230 262 H670 V270 H230Z" fill="#5a2620" />
        {/* ấm */}
        <path d="M424 236 C410 236 404 214 420 202 H480 C496 214 490 236 476 236Z" fill="#6c5a49" />
        <path d="M480 212 q20 -6 26 -18" fill="none" strokeWidth="3" />
        <rect x="438" y="194" width="24" height="9" rx="3" fill="#5a4a3c" />
        {/* hai chén */}
        <path d="M322 236 q0 -18 20 -18 h28 q20 0 20 18z" fill="#f2ead9" />
        <path d="M530 236 q0 -18 20 -18 h28 q20 0 20 18z" fill="#f2ead9" />
        <ellipse cx="356" cy="220" rx="22" ry="4" fill="#b88a49" opacity=".7" />
        <ellipse cx="564" cy="220" rx="22" ry="4" fill="#b88a49" opacity=".7" />
      </g>
      {/* hai bóng đổ chạm nhau */}
      <path d="M340 240 C320 252 300 256 270 256 M580 240 C600 252 620 256 650 256" stroke={INK} strokeWidth="6" opacity=".1" fill="none" strokeLinecap="round" />
      <Stamp x={800} y={262} s={1.1} />
      <Grain id={id} w={900} h={320} />
    </svg>
  )
}

/** Dải minh hoạ đầu trang hoạt động. */
export type SceneName = 'courtyard' | 'veranda' | 'pond' | 'gate' | 'pair'
export function Scene({ name, ...props }: { name: SceneName } & SceneProps) {
  if (name === 'courtyard') return <CourtyardScene {...props} />
  if (name === 'veranda') return <VerandaScene {...props} />
  if (name === 'pond') return <PondScene {...props} />
  if (name === 'gate') return <GateScene {...props} />
  return <PairScene {...props} />
}
