'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveArticle, deleteArticle } from '@/app/admin/actions'
import { Card, Field, ImageField, MarkdownField, MD_HINT, CharCount, SaveBar, inputCls, btnGhost } from './ui'

export default function ArticleForm({ initial, categories, products, industries, publicUrl }) {
	const router = useRouter()
	const [f, setF] = useState(initial)
	const [saving, setSaving] = useState(false)
	const [deleting, setDeleting] = useState(false)
	const [msg, setMsg] = useState(null)
	const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
	const toggle = (k, id) => set(k, f[k].includes(id) ? f[k].filter((x) => x !== id) : [...f[k], id])
	const isNew = !f.id

	async function onSubmit(e) {
		e.preventDefault()
		setSaving(true)
		setMsg(null)
		const r = await saveArticle(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push(`/admin/articles/${r.id}`)
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm(`Xóa bài viết “${f.title}”? Không thể hoàn tác.`)) return
		setDeleting(true)
		const r = await deleteArticle(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/articles')
		router.refresh()
	}

	const checks = (k, items) => (
		<div className='grid gap-2 sm:grid-cols-2'>
			{items.map((it) => (
				<label key={it.id} className='flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-sm'>
					<input type='checkbox' checked={f[k].includes(it.id)} onChange={() => toggle(k, it.id)} />
					{it.name}
				</label>
			))}
		</div>
	)

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin bài viết'>
				<Field label='Tiêu đề' required>
					<input className={inputCls} value={f.title} onChange={(e) => set('title', e.target.value)} />
				</Field>
				{!isNew && publicUrl && <p className='-mt-2 mb-4 text-xs text-slate-500'>Đường dẫn trên web: {publicUrl} (đổi tiêu đề thì đường dẫn đổi theo)</p>}
				<div className='grid gap-x-4 sm:grid-cols-3'>
					<Field label='Danh mục'>
						<select className={inputCls} value={f.category_id} onChange={(e) => set('category_id', e.target.value)}>
							<option value=''>— Không chọn —</option>
							{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
						</select>
					</Field>
					<Field label='Trạng thái'>
						<select className={inputCls} value={f.published ? '1' : '0'} onChange={(e) => set('published', e.target.value === '1')}>
							<option value='1'>Đã đăng (hiện trên web)</option>
							<option value='0'>Bản nháp (ẩn khỏi web)</option>
						</select>
					</Field>
					<Field label='Ngày đăng' hint='Chọn ngày sau hôm nay để hẹn đăng.'>
						<input type='date' className={inputCls} value={f.published_at} onChange={(e) => set('published_at', e.target.value)} />
					</Field>
				</div>
				<ImageField label='Ảnh đại diện' value={f.cover} onChange={(v) => set('cover', v)} hint='Hiện ở danh sách bài và đầu bài viết.' />
				<Field label='Tóm tắt ngắn' hint='Hiện dưới tiêu đề ở danh sách bài, nên khoảng 1–2 câu.'>
					<textarea className={inputCls} rows={3} value={f.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
				</Field>
			</Card>
			<Card title='Nội dung'>
				<MarkdownField label='Nội dung bài viết' value={f.content} onChange={(v) => set('content', v)} hint={MD_HINT} withImages />
			</Card>
			<Card title='Sản phẩm liên quan' desc='Hiện ở cuối bài viết. Không chọn thì không hiện mục này.'>
				{checks('products', products)}
			</Card>
			<Card title='Lĩnh vực liên quan'>
				{checks('industries', industries)}
			</Card>
			<details className='mb-5 rounded-lg border border-slate-200 bg-white p-5'>
				<summary className='cursor-pointer text-base font-semibold text-slate-900'>Thông tin SEO (không bắt buộc)</summary>
				<div className='mt-4'>
					<Field label='Tiêu đề SEO' hint='Để trống sẽ dùng tiêu đề bài viết.'>
						<input className={inputCls} value={f.seo_title} onChange={(e) => set('seo_title', e.target.value)} />
						<CharCount value={f.seo_title} max={60} />
					</Field>
					<Field label='Mô tả SEO' hint='Để trống sẽ dùng tóm tắt ngắn.'>
						<textarea className={inputCls} rows={3} value={f.seo_description} onChange={(e) => set('seo_description', e.target.value)} />
						<CharCount value={f.seo_description} max={160} />
					</Field>
				</div>
			</details>
			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/articles' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
