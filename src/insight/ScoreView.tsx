/** Vòng "Độ thuận" và phần giải thích cách tính (xem src/insight/score.ts). */
import { useEffect, useId, useState } from 'react'
import { SCORE_BASE, type PeriodScore } from './score'
import { periodLabel } from './period'

const PERIOD_WORD = { day: 'hôm nay', week: 'tuần này', month: 'tháng này' } as const

export function ScoreRing({ score, label, size = 76, stroke = 7 }: { score: number; label: string; size?: number; stroke?: number }) {
  const id = useId()
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  // vẽ từ 0 lên giá trị thật khi mở (chỉ là hiệu ứng, số hiển thị luôn là giá trị thật)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(score))
    return () => cancelAnimationFrame(t)
  }, [score])
  return (
    <span className="ring" style={{ width: size, height: size }} role="img" aria-label={`Độ thuận ${score}%, ${label}`}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--ring-a)" />
            <stop offset="1" stopColor="var(--ring-b)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle className="ring-arc" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <span className="ring-text" aria-hidden="true">
        <b>{score}<small>%</small></b>
        <span>{label}</span>
      </span>
    </span>
  )
}

/** Bảng cách tính: nền + từng yếu tố cộng/trừ = tổng; tuần/tháng là trung bình các ngày. */
export function ScoreBreakdown({ s }: { s: PeriodScore }) {
  const start = s.days[0].date
  if (s.period !== 'day') {
    return (
      <div className="score-bd">
        <p className="score-lead">Độ thuận {PERIOD_WORD[s.period]} ({periodLabel(s.period, start)}) là <b>trung bình {s.days.length} ngày</b>: <b>{s.score}%</b> — {s.bandLabel.toLowerCase()}.</p>
        <p className="score-sub">{s.goodDays} ngày thuận (từ 62%) · {s.careDays} ngày cần lưu ý (dưới 48%).</p>
        <ul className="score-days">
          {s.days.map((d) => (
            <li key={`${d.date.y}-${d.date.m}-${d.date.d}`} className={d.score >= 62 ? 'good' : d.score < 48 ? 'care' : ''}>
              <span>{d.date.d}/{d.date.m}</span>
              <i style={{ width: `${d.score}%` }} aria-hidden="true" />
              <b>{d.score}%</b>
            </li>
          ))}
        </ul>
        <ScoreMethod />
      </div>
    )
  }
  const sum = SCORE_BASE + s.factors.reduce((a, f) => a + f.points, 0)
  return (
    <div className="score-bd">
      <p className="score-lead">Độ thuận {PERIOD_WORD.day}: <b>{s.score}%</b> — {s.bandLabel.toLowerCase()}.</p>
      <table className="score-table">
        <tbody>
          <tr><th scope="row">Điểm nền</th><td>{SCORE_BASE}</td></tr>
          {s.factors.map((f) => (
            <tr key={f.id}>
              <th scope="row">{f.label}<small>{f.scope === 'personal' ? 'Theo hồ sơ · ' : 'Lịch chung · '}{f.note}</small></th>
              <td className={f.points > 0 ? 'plus' : 'minus'}>{f.points > 0 ? `+${f.points}` : f.points}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row">Tổng{sum !== s.score ? ` (giới hạn 5–95)` : ''}</th><td>{s.score}</td></tr>
        </tfoot>
      </table>
      <ScoreMethod />
    </div>
  )
}

function ScoreMethod() {
  return (
    <details className="disclosure">
      <summary>Cách tính & giới hạn</summary>
      <div className="small">
        <p>Độ thuận không phải xác suất hay "phần trăm may mắn". Đó là tổng điểm có trọng số của các quy tắc cổ đã có trong app, bắt đầu từ {SCORE_BASE}:</p>
        <ul>
          <li>Chi ngày với nhật chi Bát Tự: lục hợp +14, tam hợp +10, trùng chi +3, hại −8, hình −12, xung −18.</li>
          <li>Chi ngày với tuổi (năm sinh âm): hợp +6, xung −8, thiên khắc địa xung −12.</li>
          <li>Hoàng đạo +8, Hắc đạo −8 · Trực Thành/Khai/Định/Mãn +5, Phá/Nguy/Bế −6 · Tam nương, Nguyệt kỵ −6.</li>
        </ul>
        <p>Kết quả giới hạn trong 5–95%. Tuần/tháng là trung bình các ngày. Chưa xét dụng thần nên thập thần không được chấm điểm. Đây là góc nhìn tham khảo, không phải dự đoán chắc chắn.</p>
      </div>
    </details>
  )
}
