import { useEffect } from 'react'
import { SyncPanel } from '../sync/SyncPanel'
import { AccountCard } from '../auth/AccountCard'
import { Disclosure } from '../design-system/ui'
import { Link } from 'react-router-dom'
import { mascotPortrait } from '../brand/mascotAssets'
import { IcBook, IcChart, IcGlossary, IcInfo, IcNext, IcPerson, IcPlus } from '../design-system/icons'
import { TZ_OPTIONS, useSettings, type ThemePref } from '../lib/settings'
import { profileLabel, profileSummary } from '../profiles/profiles'
import { useJournal } from '../journal/journal'
import { usePrimaryProfile } from '../insight/usePrimary'
import { useStored } from '../lib/storage'
import { CONFIG_KEY } from '../sync/sync'
import { SESSION_KEY } from '../auth/passkey'

export default function CuaToiPage() {
  const [s, patch] = useSettings()
  const { profile, own } = usePrimaryProfile()
  const [journal] = useJournal()
  const [syncCfg] = useStored<unknown>(CONFIG_KEY, null)
  const [session] = useStored<unknown>(SESSION_KEY, null)
  useEffect(() => {
    document.title = 'Của tôi · KimKim Cổ Học'
  }, [])
  const tzOptions = TZ_OPTIONS.some((t) => t.id === s.timeZone) ? TZ_OPTIONS : [...TZ_OPTIONS, { id: s.timeZone, label: s.timeZone }]
  const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone

  return (
    <div style={{ maxWidth: 720 }}>
      <header className="page-head">
        <h1>Của tôi</h1>
        <p className="sub">Hồ sơ, nhật ký, giao diện và quyền riêng tư.</p>
      </header>

      <AccountCard />

      {profile && !profile.sample ? (
        <div className="me-card">
          <IcPerson />
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>{profileLabel(profile)}</b>
            <div className="small muted">{profileSummary(profile)}</div>
          </div>
          <Link className="btn btn-secondary btn-sm" to={`/la-so/ho-so/${profile.id}/sua`}>Sửa</Link>
        </div>
      ) : (
        <div className="me-card">
          <IcPerson />
          <div style={{ flex: 1 }}><b>Chưa có hồ sơ</b><div className="small muted">Tạo hồ sơ để nhận Lời tiên sinh riêng.</div></div>
          <Link className="btn btn-primary btn-sm" to="/la-so/ho-so/moi?next=%2Fcua-toi"><IcPlus /> Tạo</Link>
        </div>
      )}

      {own.length > 1 && (
        <>
          <div className="group-title">Hồ sơ chính</div>
          <div className="group">
            <label className="row">
              <span className="grow">Lời tiên sinh theo<small>Khi đổi, thông điệp được tính lại cho hồ sơ mới</small></span>
              <select className="input input-sm" value={profile?.id} onChange={(e) => patch({ primaryProfileId: e.target.value })}>
                {own.map((p) => <option key={p.id} value={p.id}>{profileLabel(p)}</option>)}
              </select>
            </label>
          </div>
        </>
      )}

      <div className="group-title">Dữ liệu của tôi</div>
      <div className="group">
        <Link className="row" to="/la-so/ho-so"><IcChart /><span className="grow">Hồ sơ ngày sinh<small>{own.length} hồ sơ của bạn · người thân lưu riêng, không ai khác xem được</small></span><IcNext width={18} /></Link>
        <Link className="row" to="/so-tay"><IcBook /><span className="grow">Nhật ký chiêm nghiệm<small>{journal.length} mục đã lưu · lá số, quẻ, vận trình, ghi chú</small></span><IcNext width={18} /></Link>
      </div>

      <Disclosure title="Cách khác: đồng bộ bằng mã (không cần tài khoản)" open={!!syncCfg && !session}>
        <SyncPanel />
      </Disclosure>

      <div className="group-title">Giao diện & thời gian</div>
      <div className="group">
        <label className="row">
          <span className="grow">Giao diện</span>
          <select className="input input-sm" value={s.theme} onChange={(e) => patch({ theme: e.target.value as ThemePref })}>
            <option value="system">Theo hệ thống</option>
            <option value="light">Sáng</option>
            <option value="dark">Tối</option>
          </select>
        </label>
        <label className="row">
          <span className="grow">Múi giờ<small>Quyết định "hôm nay", tuần (bắt đầu Thứ Hai) và tháng. Thiết bị: {deviceTz}</small></span>
          <select className="input input-sm" value={s.timeZone} onChange={(e) => patch({ timeZone: e.target.value })}>
            {tzOptions.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
      </div>

      <div className="group-title">Riêng tư</div>
      <div className="group">
        <div className="row" style={{ cursor: 'default' }}>
          <IcInfo />
          <span className="grow">
            Chưa đăng nhập thì hồ sơ chỉ nằm trên máy này. Khi đăng nhập, hồ sơ được mã hoá trên máy trước khi lưu lên máy chủ; tài khoản không có tên, email hay số điện thoại.
            <small>Chia sẻ mặc định ẩn giờ/ngày/nơi sinh. KimKim AI (nếu bật) chỉ nhận hồ sơ bạn cho phép.</small>
          </span>
        </div>
        <Link className="row" to="/gioi-thieu"><IcGlossary /><span className="grow">Giới thiệu · Phương pháp · Xoá dữ liệu</span><IcNext width={18} /></Link>
        <Link className="row" to="/thuat-ngu"><IcBook /><span className="grow">Thuật ngữ</span><IcNext width={18} /></Link>
      </div>

      <div className="group-title">Kim Kim tiên sinh</div>
      <div className="group">
        <div className="row mascot-intro" style={{ cursor: 'default' }}>
          <img src={mascotPortrait} alt="Chú chó KimKim — Kim Kim tiên sinh" />
          <span className="small">
            Kim Kim tiên sinh là chú chó KimKim thật — tai to dựng đứng, lông nâu vàng. Tiên sinh đồng hành qua lời nhắn, lời giải thích và câu trả lời trong app.
          </span>
        </div>
      </div>
    </div>
  )
}
