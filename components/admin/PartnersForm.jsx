'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { savePartner, deletePartner } from '@/app/admin/actions'
import { Card, Field, ImageField, SaveBar, inputCls, btnGhost } from './ui'

export default function PartnersForm({ initial }) {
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
		const r = await savePartner(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/partners')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm('Xóa đối tác “' + f.name + '”? Không thể hoàn tác.')) return
		setDeleting(true)
		const r = await deletePartner(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/partners')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin đối tác'>
				<Field label='Tên đối tác' required>
					<input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} />
				</Field>
				<ImageField label='Logo' required value={f.logo} onChange={(v) => set('logo', v)} hint='Nên dùng logo nền trong suốt hoặc nền trắng.' />
				<Field label='Liên kết website (tùy chọn)' hint='Để trống thì logo không bấm được.'>
					<input className={inputCls} value={f.link} onChange={(e) => set('link', e.target.value)} />
				</Field>
				<div className='grid gap-x-4 sm:grid-cols-2'>
					<Field label='Trạng thái'>
						<select className={inputCls} value={f.published ? '1' : '0'} onChange={(e) => set('published', e.target.value === '1')}>
							<option value='1'>Đã đăng (hiện trên web)</option>
							<option value='0'>Bản nháp (ẩn khỏi web)</option>
						</select>
					</Field>
					<Field label='Thứ tự hiển thị' hint='Số nhỏ hiện trước'>
						<input type='number' className={inputCls} value={f.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
					</Field>
				</div>
			</Card>
			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/partners' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
