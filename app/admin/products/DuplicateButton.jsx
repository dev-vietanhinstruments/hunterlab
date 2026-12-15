'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { duplicateProduct } from '../actions'

export default function DuplicateButton({ id }) {
	const router = useRouter()
	const [busy, setBusy] = useState(false)

	async function onClick() {
		if (!window.confirm('Nhân bản sản phẩm này? Bản sao sẽ ở trạng thái Bản nháp để bạn chỉnh sửa.')) return
		setBusy(true)
		const r = await duplicateProduct(id)
		setBusy(false)
		if (!r.ok) return window.alert(r.error)
		router.push(`/admin/products/${r.id}`)
	}

	return (
		<button type='button' onClick={onClick} disabled={busy} className='mr-3 text-slate-500 underline disabled:opacity-50'>
			{busy ? 'Đang nhân bản…' : 'Nhân bản'}
		</button>
	)
}
