'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { savePage } from '@/app/admin/actions'
import { Card, Field, ImageField, MarkdownField, MD_HINT, CharCount, RowTools, move, SaveBar, inputCls, btnGhost } from './ui'

export default function PageForm({ initial }) {
	const router = useRouter()
	const [f, setF] = useState(initial)
	const [saving, setSaving] = useState(false)
	const [msg, setMsg] = useState(null)
	const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
	const isSupport = f.slug === 'support'
	const setItem = (i, k, v) => set('items', f.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)))

	async function onSubmit(e) {
		e.preventDefault()
		setSaving(true)
		setMsg(null)
		const r = await savePage(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			{isSupport ? (
				<Card title='Các thẻ dịch vụ' desc='Hiện thành các thẻ ở cuối nhiều trang, mỗi thẻ có nút “Tìm hiểu thêm” dẫn tới trang Liên hệ.'>
					{f.items.map((it, i) => (
						<div key={i} className='mb-4 rounded-md border border-slate-200 p-3'>
							<div className='mb-2 flex items-center justify-between'>
								<span className='text-sm font-medium text-slate-800'>Thẻ {i + 1}</span>
								<RowTools
									index={i}
									count={f.items.length}
									onMove={(from, to) => set('items', move(f.items, from, to))}
									onRemove={(idx) => set('items', f.items.filter((_, j) => j !== idx))}
								/>
							</div>
							<Field label='Tên'><input className={inputCls} value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} /></Field>
							<Field label='Mô tả ngắn'><textarea className={inputCls} rows={2} value={it.desc} onChange={(e) => setItem(i, 'desc', e.target.value)} /></Field>
							<ImageField label='Biểu tượng' value={it.icon} onChange={(v) => setItem(i, 'icon', v)} />
						</div>
					))}
					<button type='button' className={btnGhost} onClick={() => set('items', [...f.items, { name: '', desc: '', icon: '' }])}>+ Thêm thẻ</button>
				</Card>
			) : (
				<Card title='Nội dung trang'>
					<Field label='Tiêu đề trang' required>
						<input className={inputCls} value={f.title} onChange={(e) => set('title', e.target.value)} />
					</Field>
					<MarkdownField label='Nội dung' value={f.content} onChange={(v) => set('content', v)} hint={MD_HINT} withImages />
				</Card>
			)}
			<Card title='Hiển thị'>
				<Field label='Trạng thái' className='max-w-sm'>
					<select className={inputCls} value={f.published ? '1' : '0'} onChange={(e) => set('published', e.target.value === '1')}>
						<option value='1'>Đã đăng (hiện trên web)</option>
						<option value='0'>Bản nháp (ẩn khỏi web)</option>
					</select>
				</Field>
			</Card>
			{!isSupport && (
				<details className='mb-5 rounded-lg border border-slate-200 bg-white p-5'>
					<summary className='cursor-pointer text-base font-semibold text-slate-900'>Thông tin SEO (không bắt buộc)</summary>
					<div className='mt-4'>
						<Field label='Tiêu đề SEO' hint='Để trống sẽ dùng tiêu đề trang.'>
							<input className={inputCls} value={f.seo_title} onChange={(e) => set('seo_title', e.target.value)} />
							<CharCount value={f.seo_title} max={60} />
						</Field>
						<Field label='Mô tả SEO'>
							<textarea className={inputCls} rows={3} value={f.seo_description} onChange={(e) => set('seo_description', e.target.value)} />
							<CharCount value={f.seo_description} max={160} />
						</Field>
					</div>
				</details>
			)}
			<SaveBar saving={saving} message={msg}>
				<Link href='/admin/pages' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
