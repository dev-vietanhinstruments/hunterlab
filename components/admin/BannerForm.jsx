'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveBanner, deleteBanner } from '@/app/admin/actions'
import { Card, Field, ImageField, SaveBar, inputCls, btnGhost } from './ui'

export default function BannerForm({ initial }) {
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
		const r = await saveBanner(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/banners')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm('Xóa banner này? Không thể hoàn tác.')) return
		setDeleting(true)
		const r = await deleteBanner(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/banners')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Ảnh banner'>
				<ImageField label='Ảnh máy tính' required value={f.image} onChange={(v) => set('image', v)} hint='Nên dùng ảnh ngang, tỉ lệ khoảng 1920 × 680.' />
				<ImageField label='Ảnh điện thoại (tùy chọn)' value={f.image_mobile} onChange={(v) => set('image_mobile', v)} hint='Để trống thì điện thoại dùng ảnh máy tính. Nên dùng ảnh gần vuông, ví dụ 800 × 800.' />
			</Card>
			<Card title='Nội dung và vị trí'>
				<Field label='Tiêu đề' hint='Không hiện trên banner; dùng làm mô tả ảnh cho người khiếm thị và công cụ tìm kiếm.'>
					<input className={inputCls} value={f.title} onChange={(e) => set('title', e.target.value)} />
				</Field>
				<Field label='Liên kết khi bấm vào (tùy chọn)' hint='Ví dụ: /products hoặc https://... Để trống thì banner không bấm được.'>
					<input className={inputCls} value={f.link} onChange={(e) => set('link', e.target.value)} />
				</Field>
				<div className='grid gap-x-4 sm:grid-cols-3'>
					<Field label='Hiện ở'>
						<select className={inputCls} value={f.placement} onChange={(e) => set('placement', e.target.value)}>
							<option value='home'>Trang chủ</option>
							<option value='inner'>Trang Sản phẩm và Lĩnh vực</option>
						</select>
					</Field>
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
			<Card title='Hẹn ngày hiển thị' desc='Để trống cả hai ô thì banner luôn hiện. Hết ngày kết thúc banner tự ẩn.'>
				<div className='grid gap-x-4 sm:grid-cols-2'>
					<Field label='Từ ngày'>
						<input type='date' className={inputCls} value={f.start_date} onChange={(e) => set('start_date', e.target.value)} />
					</Field>
					<Field label='Đến hết ngày'>
						<input type='date' className={inputCls} value={f.end_date} onChange={(e) => set('end_date', e.target.value)} />
					</Field>
				</div>
			</Card>
			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/banners' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
