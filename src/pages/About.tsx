import { useState } from 'react'
import { useAssistant } from '../ai/assistant'
import { clearAll } from '../lib/storage'
import { Link } from 'react-router-dom'
import { Disclosure, MethodBox, PageHead, copyText, downloadBlob, useToast } from '../design-system/ui'
import { IcCopy, IcDownload } from '../design-system/icons'
import { Seal } from '../design-system/art'
import { GLOSSARY } from '../content/general'
import { LUNAR_METHOD } from '../engines/lunar'
import { BAZI_METHOD } from '../engines/bazi'
import { TUVI_METHOD } from '../engines/tuviMethod'
import { ICHING_METHOD } from '../engines/iching'
import { ALMANAC_METHOD } from '../engines/almanac'
import { INSIGHT_METHOD, RULESET_VERSION } from '../insight/engine'

export function GlossaryPage() {
  const [q, setQ] = useState('')
  const groups = Array.from(new Set(GLOSSARY.map((g) => g.group)))
  const qq = q.trim().toLowerCase()
  const items = GLOSSARY.filter((g) => !qq || g.term.toLowerCase().includes(qq) || g.plain.toLowerCase().includes(qq))
  return (
    <>
      <PageHead title="Thuật ngữ" eyebrow="Giải thích dễ hiểu" />
      <div className="field" style={{ marginBottom: 16 }}>
        <label htmlFor="gq">Tìm thuật ngữ</label>
        <input id="gq" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: nhật chủ, tháng nhuận" />
      </div>
      {items.length === 0 && <p className="empty">Chưa có thuật ngữ này.</p>}
      {groups.map((g) => {
        const gi = items.filter((x) => x.group === g)
        if (!gi.length) return null
        return (
          <section key={g} className="panel" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem' }}>{g}</h2>
            <dl className="glossary">
              {gi.map((x) => (
                <div key={x.term}>
                  <dt>{x.term}</dt>
                  <dd>{x.plain}</dd>
                </div>
              ))}
            </dl>
          </section>
        )
      })}
    </>
  )
}

export function AboutPage() {
  const toast = useToast()
  const [fb, setFb] = useState({ kind: 'Góp ý chung', text: '', contact: '' })
  const fbText = () => `KimKim Cổ Học — góp ý\nLoại: ${fb.kind}\n${fb.contact ? `Liên hệ: ${fb.contact}\n` : ''}Trình duyệt: ${navigator.userAgent}\nThời gian: ${new Date().toISOString()}\n\n${fb.text}`
  return (
    <>
      <PageHead title="Giới thiệu" eyebrow="KimKim Cổ Học" />
      <section className="panel reading">
        <div className="kk-greet" style={{ marginBottom: 12 }}>
          <Seal size={36} />
          <p style={{ margin: 0 }}>KimKim là người dẫn đường nhỏ trong sân đình — không phải thầy bói, không phải thần linh. KimKim giúp bạn đọc các phương pháp cổ học một cách dễ hiểu và tự suy ngẫm.</p>
        </div>
        <p>Ứng dụng gom Tử Vi, Bát Tự, Kinh Dịch, xin xăm, lịch âm và chọn ngày vào một nơi, trình bày như tri thức truyền thống để tham khảo — không khẳng định tương lai, không thay thế tư vấn y tế, pháp lý, tài chính hay tâm lý. Phần bói toán không phải là giáo lý của tôn giáo nào. Bối cảnh "làng KimKim" là hư cấu.</p>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: '1.2rem' }}>Phương pháp & nguồn</h2>
        <div className="stack-sm">
          <MethodBox method={LUNAR_METHOD} />
          <MethodBox method={BAZI_METHOD} />
          <MethodBox method={TUVI_METHOD} extra={TUVI_METHOD.conventions} />
          <MethodBox method={ICHING_METHOD} />
          <MethodBox method={ALMANAC_METHOD} />
          <MethodBox method={INSIGHT_METHOD} extra={[`Quy tắc ${RULESET_VERSION}. Thông điệp ổn định trong cùng kỳ; đổi hồ sơ, múi giờ hoặc phiên bản thì tính lại.`]} />
        </div>
        <Disclosure title="Nội dung diễn giải">
          <p className="small">Lời diễn giải sao Tử Vi, nhật chủ, 64 quẻ, bộ 24 quẻ xăm (thơ lục bát) và bài đọc văn hoá do KimKim biên soạn mới. Không sao chép lời bình của sách hay ứng dụng khác. Mục "KimKim giải thích thêm" là nội dung soạn sẵn. Câu trả lời của KimKim AI luôn được gắn nhãn "Diễn giải AI", tách riêng khỏi dữ liệu tính toán và nội dung biên soạn.</p>
        </Disclosure>
        <Disclosure title="Giấy phép phần mềm & tài nguyên">
          <ul className="small">
            <li>iztro 2.6.5 — MIT License (an sao Tử Vi).</li>
            <li>React, React Router, Vite — MIT License.</li>
            <li>Phông Noto Serif, Be Vietnam Pro — SIL Open Font License 1.1 (qua Fontsource, tự lưu trữ cùng app).</li>
            <li>Minh hoạ, icon, linh vật con dấu: vẽ riêng cho KimKim.</li>
          </ul>
        </Disclosure>
      </section>

      <PrivacySection />

      <section className="panel" style={{ marginTop: 16 }} aria-labelledby="fb">
        <h2 id="fb" style={{ fontSize: '1.2rem' }}>Góp ý</h2>
        <p className="small muted">Bản thử nghiệm chưa có máy chủ nhận góp ý. Bạn viết ở đây, rồi chép hoặc tải về để gửi cho người đã chia sẻ app này với bạn.</p>
        <div className="stack">
          <div className="field">
            <label htmlFor="fb-kind">Loại góp ý</label>
            <select id="fb-kind" className="input" value={fb.kind} onChange={(e) => setFb({ ...fb, kind: e.target.value })}>
              {['Góp ý chung', 'Báo lỗi', 'Sai lệch kết quả tính', 'Đề xuất tính năng'].map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="fb-text">Nội dung</label>
            <textarea id="fb-text" className="input" value={fb.text} onChange={(e) => setFb({ ...fb, text: e.target.value })} placeholder="Bạn thấy điều gì chưa ổn, hoặc muốn có thêm điều gì?" />
            <span className="hint">Đừng ghi ngày giờ sinh thật nếu không cần thiết.</span>
          </div>
          <div className="field">
            <label htmlFor="fb-contact">Cách liên hệ lại <span className="muted small">(không bắt buộc)</span></label>
            <input id="fb-contact" className="input" value={fb.contact} onChange={(e) => setFb({ ...fb, contact: e.target.value })} />
          </div>
          <div className="btn-row">
            <button className="btn btn-primary btn-sm" disabled={!fb.text.trim()} onClick={async () => toast((await copyText(fbText())) ? 'Đã chép nội dung góp ý — hãy dán vào tin nhắn hoặc email.' : 'Không chép được, hãy dùng nút tải về.')}><IcCopy /> Chép nội dung</button>
            <button className="btn btn-secondary btn-sm" disabled={!fb.text.trim()} onClick={async () => toast((await downloadBlob(new Blob([fbText()], { type: 'text/plain;charset=utf-8' }), 'kimkim-gop-y.txt')) ? 'Đã tải tệp góp ý.' : 'Chưa tải được — hãy dùng nút chép nội dung.')}><IcDownload /> Tải tệp .txt</button>
          </div>
        </div>
      </section>
      <p className="small muted" style={{ marginTop: 16 }}><Link to="/so-tay">Quản lý & xoá dữ liệu trong Sổ tay</Link> · <Link to="/thuat-ngu">Thuật ngữ</Link></p>
    </>
  )
}

function PrivacySection() {
  const ai = useAssistant()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  return (
    <section className="panel reading" style={{ marginTop: 16 }} aria-labelledby="privacy">
      <h2 id="privacy" style={{ fontSize: '1.2rem' }}>Quyền riêng tư & dữ liệu</h2>
      <ul className="small">
        <li><b>Hồ sơ, Sổ tay, quẻ đã gieo</b> lưu trong bộ nhớ của trình duyệt trên thiết bị này (localStorage). Không có tài khoản. Mặc định không gửi lên máy chủ.</li>
        <li><b>Đồng bộ nhiều máy (tuỳ chọn, tắt sẵn).</b> Khi bật, hồ sơ, Sổ tay, múi giờ và hồ sơ chính được mã hoá AES-256-GCM ngay trên máy bằng khoá dẫn xuất từ mã đồng bộ của bạn, rồi mới gửi lên. Máy chủ chỉ giữ bản mã hoá và không có khoá giải mã. Ai có mã đồng bộ đều đọc được dữ liệu — hãy giữ mã như mật khẩu. Bạn có thể xoá bản trên máy chủ bất cứ lúc nào (Của tôi › Đồng bộ).</li>
        <li><b>Tính toán</b> (âm lịch, Bát Tự, Tử Vi, Kinh Dịch, chọn ngày) chạy ngay trên thiết bị.</li>
        <li><b>KimKim AI</b> là ngoại lệ: khi bạn hỏi, câu hỏi và dữ liệu cần thiết được gửi qua máy chủ KimKim tới Google Gemini API (gói miễn phí). Theo bảng giá Gemini API, dữ liệu ở gói miễn phí có thể được Google dùng để cải thiện sản phẩm và có thể được người của Google xem xét. Hồ sơ ngày sinh chỉ được gửi khi bạn bật chia sẻ cho từng hồ sơ; tên thật không được gửi. Máy chủ KimKim không ghi lại nội dung hỏi đáp. Khi hết hạn mức miễn phí, app chuyển về phần giải thích soạn sẵn. Hội thoại AI chỉ giữ trong tab đang mở, không tự lưu và không tự đưa vào ảnh chia sẻ.</li>
        <li><b>Ảnh chia sẻ</b> mặc định ẩn tên, ngày giờ sinh và câu hỏi riêng; bạn xem trước đúng nội dung trước khi tải. KimKim không tạo đường dẫn kết quả công khai.</li>
      </ul>
      <div className="btn-row">
        {ai.consented ? (
          <button className="btn btn-secondary btn-sm" onClick={() => { ai.revokeConsent(); ai.clear(); toast('Đã tắt đồng ý dùng KimKim AI và xoá hội thoại đang mở.') }}>Tắt đồng ý dùng KimKim AI</button>
        ) : (
          <span className="small muted">Bạn chưa đồng ý dùng KimKim AI.</span>
        )}
        {confirm ? (
          <button className="btn btn-danger btn-sm" onClick={() => { clearAll(); ai.clear(); setConfirm(false); toast('Đã xoá toàn bộ dữ liệu KimKim trên thiết bị này.') }}>Xác nhận xoá hết</button>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setConfirm(true)}>Xoá toàn bộ dữ liệu trên thiết bị…</button>
        )}
      </div>
      {confirm && <p className="small" role="alert">Thao tác này xoá mọi hồ sơ, Sổ tay, quẻ đang mở và lựa chọn đồng ý AI. Không thể hoàn tác.</p>}
    </section>
  )
}

export function NotFound() {
  return (
    <>
      <PageHead title="Lạc lối rồi" />
      <p>Trang này không có trong làng KimKim.</p>
      <Link className="btn btn-primary" to="/">Về trang Hôm nay</Link>
    </>
  )
}
