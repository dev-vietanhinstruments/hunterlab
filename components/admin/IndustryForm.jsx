'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveIndustry, deleteIndustry } from '@/app/admin/actions'
import { Card, Field, ImageField, StringListEditor, SaveBar, CharCount, inputCls, btnGhost } from './ui'

export default function IndustryForm({ initial, publicUrl, linkedProducts = [] }) {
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
		const r = await saveIndustry(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/industries')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm(`Xóa lĩnh vực “${f.name}”? Lĩnh vực này cũng sẽ được gỡ khỏi các sản phẩm đang dùng nó.`)) return
		setDeleting(true)
		const r = await deleteIndustry(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/industries')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin lĩnh vực'>
				<Field label='Tên lĩnh vực' required>
					<input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} />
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
				<ImageField label='Biểu tượng (icon)' required value={f.icon} onChange={(v) => set('icon', v)} hint='Hiện ở thẻ lĩnh vực. Nên dùng ảnh vuông hoặc SVG. Các icon cũ dạng /industries/xxx.svg vẫn dùng bình thường.' />
				<ImageField label='Ảnh bìa' value={f.cover} onChange={(v) => set('cover', v)} hint='Ảnh nền ở đầu trang lĩnh vực (nên là ảnh ngang, chữ trắng sẽ nằm trên ảnh). Nên dùng ảnh do công ty sở hữu hoặc có bản quyền.' />
				{!isNew && publicUrl && (
					<p className='text-sm text-slate-600'>
						Đường dẫn trên web:{' '}
						<a href={publicUrl} target='_blank' rel='noreferrer' className='text-primary underline break-all'>{publicUrl}</a>
					</p>
				)}
			</Card>

			<Card title='Ứng dụng'>
				<Field label='Đoạn giới thiệu'>
					<textarea className={inputCls} rows={4} value={f.app_desc || ''} onChange={(e) => set('app_desc', e.target.value)} />
				</Field>
				<span className='block text-sm font-medium text-slate-800 mb-1'>Các nhóm mẫu đo được</span>
				<StringListEditor items={f.app_items} onChange={(v) => set('app_items', v)} addLabel='Thêm mục' />
			</Card>

			{!isNew && (
				<Card title='Sản phẩm đang hiện ở lĩnh vực này' desc='Tự động lấy từ các sản phẩm có chọn lĩnh vực này. Muốn thêm/bớt, hãy sửa ở trang của từng sản phẩm.'>
					{linkedProducts.length ? (
						<ul className='list-disc pl-5 text-sm text-slate-700'>
							{linkedProducts.map((p) => (
								<li key={p.id}><Link href={`/admin/products/${p.id}`} className='text-primary underline'>{p.name}</Link></li>
							))}
						</ul>
					) : (
						<p className='text-sm text-slate-500'>Chưa có sản phẩm nào.</p>
					)}
				</Card>
			)}

			<details className='mb-5 rounded-lg border border-slate-200 bg-white p-5'>
				<summary className='cursor-pointer text-base font-semibold text-slate-900'>Thông tin SEO (không bắt buộc)</summary>
				<div className='mt-4'>
					<Field label='Tiêu đề hiển thị trên Google'>
						<input className={inputCls} value={f.seo_title || ''} onChange={(e) => set('seo_title', e.target.value)} />
						<CharCount value={f.seo_title || ''} max={60} />
					</Field>
					<Field label='Mô tả hiển thị trên Google'>
						<textarea className={inputCls} rows={3} value={f.seo_description || ''} onChange={(e) => set('seo_description', e.target.value)} />
						<CharCount value={f.seo_description || ''} max={160} />
					</Field>
				</div>
			</details>

			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/industries' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
