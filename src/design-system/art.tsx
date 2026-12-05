/* Minh hoạ "Nếp Việt" — vẽ riêng cho KimKim, phong cách khắc gỗ phẳng. Bối cảnh hư cấu, không mô phỏng di tích có thật. */
import type { SVGProps } from 'react'

export function Courtyard(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 800 400" role="img" aria-label="Minh hoạ sân đình làng: cổng làng, mái ngói, cây đa và ao sen" {...props}>
      <defs>
        <pattern id="tiles" width="14" height="8" patternUnits="userSpaceOnUse">
          <rect width="14" height="8" fill="#7b3f31" />
          <path d="M0 8 Q7 2 14 8" fill="none" stroke="#5b2c22" strokeWidth="1.2" />
        </pattern>
        <pattern id="bricks" width="28" height="12" patternUnits="userSpaceOnUse">
          <rect width="28" height="12" fill="#c88466" />
          <path d="M0 0H28M0 6H28M7 0V6M21 6V12" stroke="#a5654b" strokeWidth="1" />
        </pattern>
        <pattern id="paperGrain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".6" fill="#d8c6a6" opacity=".5" />
          <circle cx="4" cy="4" r=".5" fill="#d8c6a6" opacity=".4" />
        </pattern>
      </defs>
      <rect width="800" height="400" fill="#efe3cc" />
      <rect width="800" height="400" fill="url(#paperGrain)" />
      {/* mặt trời son */}
      <circle cx="610" cy="92" r="40" fill="#d9a48c" opacity=".55" />
      <circle cx="610" cy="92" r="28" fill="#c2705a" opacity=".55" />
      {/* đồi xa */}
      <path d="M0 230 C120 180 220 200 320 185 C420 170 520 196 620 178 C700 166 760 178 800 172 V260 H0Z" fill="#cdd5c0" />
      <path d="M0 250 C140 220 260 238 380 226 C520 212 640 236 800 220 V280 H0Z" fill="#b7c4aa" />
      {/* hàng tre */}
      <g fill="#7f9a78">
        {[30, 60, 92, 680, 712, 748, 778].map((x, i) => (
          <path key={i} d={`M${x} 250 q-6 -50 4 -96 q10 46 6 96z`} opacity={0.75 + (i % 3) * 0.08} />
        ))}
      </g>
      {/* đình: mái hai tầng, đầu đao cong */}
      <g>
        <rect x="270" y="196" width="260" height="70" fill="#d8c09a" stroke="#302b26" strokeWidth="2" />
        <g stroke="#302b26" strokeWidth="2">
          {[290, 330, 370, 430, 470, 510].map((x) => (
            <line key={x} x1={x} y1="200" x2={x} y2="266" />
          ))}
        </g>
        <rect x="388" y="214" width="24" height="52" fill="#6e3a2e" />
        <path d="M232 204 Q260 196 290 176 L510 176 Q540 196 568 204 Q560 190 556 186 L400 150 L244 186 Q240 190 232 204Z" fill="url(#tiles)" stroke="#302b26" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M232 204 q-10 -4 -14 -18 q8 6 18 8z M568 204 q10 -4 14 -18 q-8 6 -18 8z" fill="#302b26" />
        <path d="M296 150 Q318 142 340 126 L460 126 Q482 142 504 150 L400 104Z" fill="url(#tiles)" stroke="#302b26" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M296 150 q-8 -3 -11 -15 q6 5 13 7z M504 150 q8 -3 11 -15 q-6 5 -13 7z" fill="#302b26" />
        <rect x="330" y="150" width="140" height="28" fill="#d8c09a" stroke="#302b26" strokeWidth="2" />
        <path d="M392 104 h16 M400 96 v8" stroke="#302b26" strokeWidth="3" />
        <circle cx="400" cy="92" r="5" fill="#ad8546" stroke="#302b26" strokeWidth="1.5" />
      </g>
      {/* sân gạch phối cảnh */}
      <path d="M180 400 L330 266 L470 266 L620 400Z" fill="url(#bricks)" />
      <path d="M180 400 L330 266 L470 266 L620 400" fill="none" stroke="#8d5038" strokeWidth="2" />
      {/* cây đa */}
      <g>
        <path d="M640 330 C636 290 650 250 646 214 L668 214 C664 250 676 290 674 330Z" fill="#6b5141" stroke="#302b26" strokeWidth="2" />
        <g stroke="#6b5141" strokeWidth="2" fill="none">
          <path d="M636 222 C620 250 624 290 618 330" />
          <path d="M682 222 C700 254 694 290 702 330" />
          <path d="M600 210 C594 250 598 300 596 330" opacity=".7" />
        </g>
        <g stroke="#302b26" strokeWidth="2">
          <ellipse cx="656" cy="176" rx="118" ry="64" fill="#4f6f55" />
          <ellipse cx="600" cy="150" rx="62" ry="40" fill="#5d7f60" />
          <ellipse cx="712" cy="146" rx="66" ry="42" fill="#5d7f60" />
          <ellipse cx="660" cy="122" rx="58" ry="36" fill="#6c8f6b" />
        </g>
        <g fill="#3e5a45" opacity=".6">
          <circle cx="620" cy="182" r="6" />
          <circle cx="690" cy="190" r="5" />
          <circle cx="652" cy="150" r="4" />
          <circle cx="720" cy="160" r="5" />
        </g>
      </g>
      {/* ao sen */}
      <path d="M560 400 C580 350 680 338 800 350 V400Z" fill="#7fa094" stroke="#302b26" strokeWidth="2" />
      <g stroke="#302b26" strokeWidth="1.6">
        <ellipse cx="640" cy="378" rx="22" ry="7" fill="#5f8a6a" />
        <ellipse cx="712" cy="370" rx="26" ry="8" fill="#5f8a6a" />
        <ellipse cx="770" cy="384" rx="20" ry="6" fill="#5f8a6a" />
        <path d="M690 360 q-6 -16 6 -26 q12 10 6 26z" fill="#e9b7a8" />
        <path d="M684 362 q-10 -8 -6 -20 q8 6 12 18z M702 362 q10 -8 6 -20 q-8 6 -12 18z" fill="#dc9a88" />
      </g>
      {/* cổng làng (tiền cảnh trái) */}
      <g>
        <rect x="40" y="208" width="44" height="192" fill="#d8c09a" stroke="#302b26" strokeWidth="2.4" />
        <rect x="196" y="208" width="44" height="192" fill="#d8c09a" stroke="#302b26" strokeWidth="2.4" />
        <path d="M84 400 V286 Q140 236 196 286 V400Z" fill="#efe3cc" opacity=".0" />
        <path d="M84 400 V280 Q140 230 196 280 V400" fill="none" stroke="#302b26" strokeWidth="2.4" />
        <rect x="84" y="208" width="112" height="56" fill="#d8c09a" stroke="#302b26" strokeWidth="2.4" />
        <rect x="104" y="220" width="72" height="30" fill="#f5ecdd" stroke="#963e34" strokeWidth="2" />
        <text x="140" y="241" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="15" fontWeight="700" fill="#963e34">KimKim</text>
        <path d="M22 210 Q50 204 70 188 L210 188 Q230 204 258 210 Q252 198 250 194 L140 166 L30 194 Q28 198 22 210Z" fill="url(#tiles)" stroke="#302b26" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M22 210 q-8 -3 -10 -14 q6 5 12 6z M258 210 q8 -3 10 -14 q-6 5 -12 6z" fill="#302b26" />
        <circle cx="140" cy="160" r="5" fill="#ad8546" stroke="#302b26" strokeWidth="1.5" />
        <g stroke="#302b26" strokeWidth="1.4" opacity=".55">
          <path d="M48 300 h28 M48 330 h28 M204 300 h28 M204 330 h28" />
        </g>
      </g>
      {/* đèn lồng nhỏ */}
      <g stroke="#302b26" strokeWidth="1.6">
        <line x1="140" y1="264" x2="140" y2="276" />
        <ellipse cx="140" cy="286" rx="9" ry="11" fill="#c2705a" />
      </g>
    </svg>
  )
}

/** Con dấu KimKim — linh vật dạng ấn son, có "đôi mắt" nhỏ (không phải thần linh). */
export function Seal({ size = 40, mood = 'smile' }: { size?: number; mood?: 'smile' | 'think' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#963e34" />
      <rect x="7" y="7" width="34" height="34" rx="6" fill="none" stroke="#f5ecdd" strokeWidth="1.6" strokeDasharray="5 2.2" />
      <circle cx="18" cy="21" r="2.6" fill="#f5ecdd" />
      <circle cx="30" cy="21" r="2.6" fill="#f5ecdd" />
      {mood === 'smile' ? (
        <path d="M18 29 q6 5 12 0" fill="none" stroke="#f5ecdd" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M19 30 h10" fill="none" stroke="#f5ecdd" strokeWidth="2.2" strokeLinecap="round" />
      )}
      <path d="M12 12 q3 -3 6 0" fill="none" stroke="#f5ecdd" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function StickTube({ shaking = false, revealed }: { shaking?: boolean; revealed?: number | null }) {
  return (
    <svg viewBox="0 0 200 260" className={shaking ? 'tube shaking' : 'tube'} role="img" aria-label="Ống xăm bằng tre">
      <g stroke="#302b26" strokeWidth="2">
        {[-18, -8, 2, 12, 22, -13, 7, 17].map((dx, i) => (
          <rect key={i} x={92 + dx} y={30 + (i % 3) * 8} width="8" height="120" rx="2" fill={i % 2 ? '#d7b57c' : '#c9a468'} transform={`rotate(${dx / 2} ${96 + dx} 150)`} />
        ))}
        {revealed != null && (
          <g className="stick-out">
            <rect x="94" y="-6" width="12" height="140" rx="3" fill="#e2c08a" />
            <rect x="96" y="2" width="8" height="30" fill="#963e34" stroke="none" />
            <text x="100" y="58" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="12" fontWeight="700" fill="#302b26" stroke="none" transform="rotate(90 100 58)">
              {revealed}
            </text>
          </g>
        )}
        <path d="M58 110 h84 l-8 140 h-68z" fill="#8a5a3c" />
        <path d="M58 110 h84" strokeWidth="3" />
        <path d="M62 140 h76 M64 200 h72" stroke="#5e3b27" strokeWidth="3" />
        <rect x="84" y="160" width="32" height="24" rx="3" fill="#963e34" />
        <text x="100" y="177" textAnchor="middle" fontFamily="Noto Serif, serif" fontSize="12" fill="#f5ecdd" stroke="none" fontWeight="700">
          KK
        </text>
      </g>
    </svg>
  )
}

export function CoinFace({ value }: { value: 2 | 3 | null }) {
  // 3 = ngửa (mặt chữ), 2 = sấp (mặt trơn)
  return (
    <svg viewBox="0 0 64 64" className="coin-svg" aria-label={value === 3 ? 'Ngửa (3)' : value === 2 ? 'Sấp (2)' : 'Chưa gieo'}>
      <circle cx="32" cy="32" r="29" fill={value === null ? '#e3d3b8' : value === 3 ? '#c7a062' : '#a9894f'} stroke="#302b26" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#302b26" strokeWidth="1.2" opacity=".5" />
      <rect x="25" y="25" width="14" height="14" fill="#f5ecdd" stroke="#302b26" strokeWidth="2" />
      {value === 3 && (
        <g fill="#302b26">
          <rect x="29" y="12" width="6" height="7" rx="1" />
          <rect x="29" y="45" width="6" height="7" rx="1" />
          <rect x="12" y="29" width="7" height="6" rx="1" />
          <rect x="45" y="29" width="7" height="6" rx="1" />
        </g>
      )}
    </svg>
  )
}

export function LotusEmpty() {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true">
      <ellipse cx="60" cy="82" rx="46" ry="10" fill="#cfdcd2" />
      <path d="M60 78 q-14 -24 0 -46 q14 22 0 46z" fill="#e9b7a8" stroke="#302b26" strokeWidth="1.6" />
      <path d="M58 80 q-26 -6 -30 -30 q22 4 30 30z M62 80 q26 -6 30 -30 q-22 4 -30 30z" fill="#dc9a88" stroke="#302b26" strokeWidth="1.6" />
    </svg>
  )
}

export function Ornament() {
  return <div className="divider" role="separator" />
}
