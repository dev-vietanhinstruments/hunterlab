'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteMedia } from '../actions'
import { UploadButton, btnGhost, btnDanger, btnPrimary, Notice } from '@/components/admin/ui'

const isImage = (n) => /\.(jpe?g|png|webp|gif|avif|svg)$/i.test(n)
const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB')

export default function MediaManager({ files }) {
	const router = useRouter()
	const [copied, setCopied] = useState('')
	const [error, setError] = useState('')

	async function copy(url) {
		try {
			await navigator.clipboard.writeText(url)
			setCopied(url)
			setTimeout(() => setCopied(''), 1500)
		} catch {
			window.prompt('Sao chép link này:', url)
		}
	}

	async function remove(f) {
		if (!window.confirm(`Xóa file “${f.name}”? Nếu file đang được dùng ở sản phẩm nào, ảnh sẽ bị mất trên web.`)) return
		const r = await deleteMedia(f.name)
		if (!r.ok) return setError(r.error)
		router.refresh()
	}

	return (
		<div>
			<div className='mb-5'>
				<UploadButton multiple className={btnPrimary} accept='image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,application/pdf' onDone={() => router.refresh()}>
					Tải ảnh / PDF lên
				</UploadButton>
			</div>
			{error && <div className='mb-4'><Notice type='error'>{error}</Notice></div>}
			<div className='grid gap-4 sm:grid-cols-2 md:grid-cols-3'>
				{files.map((f) => (
					<div key={f.name} className='rounded-lg border border-slate-200 bg-white p-3'>
						<div className='flex h-32 items-center justify-center overflow-hidden rounded bg-slate-50'>
							{isImage(f.name) ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img src={f.url} alt='' className='max-h-full max-w-full object-contain' />
							) : (
								<span className='text-sm text-slate-500'>PDF</span>
							)}
						</div>
						<p className='mt-2 truncate text-xs text-slate-700' title={f.name}>{f.name}</p>
						<p className='text-xs text-slate-500'>{kb(f.size)}</p>
						<div className='mt-2 flex gap-2'>
							<button className={btnGhost} onClick={() => copy(f.url)}>{copied === f.url ? 'Đã chép' : 'Sao chép link'}</button>
							<button className={btnDanger} onClick={() => remove(f)}>Xóa</button>
						</div>
					</div>
				))}
			</div>
			{!files.length && <p className='rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500'>Chưa có file nào. Bấm “Tải ảnh / PDF lên” để bắt đầu.</p>}
		</div>
	)
}
