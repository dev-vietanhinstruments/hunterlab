'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { importSampleData } from './actions'
import { btnPrimary, Notice } from '@/components/admin/ui'

export default function ImportButton() {
	const router = useRouter()
	const [busy, setBusy] = useState(false)
	const [res, setRes] = useState(null)

	async function onClick() {
		setBusy(true)
		const r = await importSampleData()
		setBusy(false)
		setRes(r)
		if (r.ok) router.refresh()
	}

	return (
		<div>
			<button className={btnPrimary} onClick={onClick} disabled={busy}>
				{busy ? 'Đang nhập dữ liệu…' : 'Nhập dữ liệu từ website hiện tại'}
			</button>
			{res && !res.ok && <div className='mt-3'><Notice type='error'>{res.error}</Notice></div>}
		</div>
	)
}
