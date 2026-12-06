import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageHead } from '../design-system/ui'
import { AssistantPanel } from '../ai/AssistantPanel'
import { useAssistant } from '../ai/assistant'

/** Trang KimKim AI riêng (di động & màn hình hẹp). Trên desktop rộng, chuyển sang khung bên cạnh. */
export default function KimKimPage() {
  const a = useAssistant()
  const nav = useNavigate()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from
  useEffect(() => {
    if (a.isDesktop) {
      a.openAssistant()
      nav(from ?? '/', { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.isDesktop])
  return (
    <div className="kimkim-page">
      <PageHead title="Hỏi KimKim" back={{ to: from ?? '/', label: from ? 'Quay lại' : 'Hôm nay' }} />
      <AssistantPanel variant="page" />
    </div>
  )
}
