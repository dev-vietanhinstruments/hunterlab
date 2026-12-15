'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveArticleCategory, deleteArticleCategory } from '@/app/admin/actions'
import { Card, Field, SaveBar, inputCls, btnGhost } from './ui'

export default function ArticleCategoryForm({ initial }) {
	const router = useRouter()
	const [f, setF] = useState(initial)
	const [saving, setSaving] = useState(false)
	const [deleting, setDeleting] = useState(false)
	const [msg, setMsg] = useState(null)
	const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
	const isNew = !f.id

	async function onSubmit(e) {
		e.preventDefault()
		setSaving(true)
		setMsg(null)
		const r = await saveArticleCategory(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/article-categories')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm(`Xóa danh mục “${f.name}”?`)) return
		setDeleting(true)
		const r = await deleteArticleCategory(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/article-categories')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin danh mục'>
				<Field label='Tên danh mục' required hint='Hiện làm nhãn lọc và tiêu đề trang danh mục.'>
					<input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} />
				</Field>
				<Field label='Mã đường dẫn' required hint='Chữ thường không dấu, số, dấu gạch ngang. Ví dụ: tin-tuc. Tạo trang /blog/category/tin-tuc.'>
					<input className={inputCls} value={f.tag} onChange={(e) => set('tag', e.target.value)} />
				</Field>
				<Field label='Đoạn giới thiệu ngắn' hint='Hiện dưới tiêu đề trên trang danh mục. Có thể để trống.'>
					<textarea className={inputCls} rows={4} value={f.description || ''} onChange={(e) => set('description', e.target.value)} />
				</Field>
				<Field label='Thứ tự hiển thị' hint='Số nhỏ hiện trước' className='max-w-xs'>
					<input type='number' className={inputCls} value={f.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
				</Field>
			</Card>
			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/article-categories' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
