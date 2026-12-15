'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveCategory, deleteCategory } from '@/app/admin/actions'
import { Card, Field, SaveBar, inputCls, btnGhost } from './ui'

export default function CategoryForm({ initial }) {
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
		const r = await saveCategory(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/categories')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm(`Xóa danh mục “${f.name}”?`)) return
		setDeleting(true)
		const r = await deleteCategory(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/categories')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin danh mục'>
				<Field label='Tên danh mục' required hint='Hiện làm tiêu đề mục trên trang Sản phẩm.'>
					<input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} />
				</Field>
				<Field label='Mã đường dẫn' required hint='Chữ thường không dấu, số, dấu gạch ngang. Ví dụ: may-de-ban. Dùng cho liên kết dạng /products#may-de-ban.'>
					<input className={inputCls} value={f.tag} onChange={(e) => set('tag', e.target.value)} />
				</Field>
				<Field label='Đoạn giới thiệu ngắn' hint='Hiện dưới tiêu đề mục trên trang Sản phẩm. Có thể để trống.'>
					<textarea className={inputCls} rows={4} value={f.description || ''} onChange={(e) => set('description', e.target.value)} />
				</Field>
				<div className='grid gap-x-4 sm:grid-cols-2'>
					<Field label='Thứ tự hiển thị' hint='Số nhỏ hiện trước'>
						<input type='number' className={inputCls} value={f.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
					</Field>
					<Field label='Hiện ở trang Lĩnh vực'>
						<select className={inputCls} value={f.show_in_industries ? '1' : '0'} onChange={(e) => set('show_in_industries', e.target.value === '1')}>
							<option value='1'>Có — sản phẩm của danh mục này hiện ở trang Lĩnh vực</option>
							<option value='0'>Không — ví dụ dòng máy đã ngừng sản xuất</option>
						</select>
					</Field>
				</div>
			</Card>
			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/categories' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
