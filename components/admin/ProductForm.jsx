'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveProduct, deleteProduct } from '@/app/admin/actions'
import {
	Card, Field, ImageField, MarkdownField, MD_HINT, StringListEditor, RowTools, move,
	SaveBar, UploadButton, MediaPickerButton, CharCount, inputCls, btnGhost,
} from './ui'

export default function ProductForm({ initial, categories, industries, publicUrl }) {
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
		const r = await saveProduct(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/products')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm(`Xóa sản phẩm “${f.name}”? Việc này không thể hoàn tác.`)) return
		setDeleting(true)
		const r = await deleteProduct(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/products')
		router.refresh()
	}

	const toggleIndustry = (id) =>
		set('industries', f.industries.includes(id) ? f.industries.filter((x) => x !== id) : [...f.industries, id])

	const setSpec = (i, k, v) => set('specifications', f.specifications.map((s, j) => (j === i ? { ...s, [k]: v } : s)))
	const setDoc = (i, k, v) => set('documents', f.documents.map((s, j) => (j === i ? { ...s, [k]: v } : s)))

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin cơ bản'>
				<Field label='Tên sản phẩm' required>
					<input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} />
				</Field>
				<div className='grid gap-x-4 sm:grid-cols-3'>
					<Field label='Danh mục' required>
						<select className={inputCls} value={f.category_id || ''} onChange={(e) => set('category_id', Number(e.target.value))}>
							<option value=''>— Chọn danh mục —</option>
							{categories.map((c) => (
								<option key={c.id} value={c.id}>{c.name}</option>
							))}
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
				<ImageField label='Ảnh đại diện' required value={f.image} onChange={(v) => set('image', v)} hint='Nên dùng ảnh nền trong suốt hoặc nền trắng. Ảnh lớn sẽ được tự động thu nhỏ.' />
				{!isNew && publicUrl && (
					<p className='text-sm text-slate-600'>
						Đường dẫn trên web:{' '}
						<a href={publicUrl} target='_blank' rel='noreferrer' className='text-primary underline break-all'>
							{publicUrl}
						</a>
						<span className='block text-xs text-slate-500'>Đường dẫn được tạo từ tên sản phẩm; nếu đổi tên thì đường dẫn đổi theo.</span>
					</p>
				)}
			</Card>

			<Card title='Lĩnh vực áp dụng' desc='Sản phẩm sẽ tự hiện ở trang của các lĩnh vực được chọn (trừ danh mục đã ngừng sản xuất).'>
				<div className='grid gap-2 sm:grid-cols-2 md:grid-cols-3'>
					{industries.map((i) => (
						<label key={i.id} className='flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm'>
							<input type='checkbox' checked={f.industries.includes(i.id)} onChange={() => toggleIndustry(i.id)} />
							{i.name}
						</label>
					))}
				</div>
			</Card>

			<Card title='Mô tả'>
				<MarkdownField label='Mô tả sản phẩm' value={f.description} onChange={(v) => set('description', v)} rows={8} hint={MD_HINT} />
			</Card>

			<Card title='Tính năng nổi bật' desc='Mỗi dòng là một gạch đầu dòng ở đầu trang sản phẩm.'>
				<StringListEditor items={f.features} onChange={(v) => set('features', v)} addLabel='Thêm tính năng' />
			</Card>

			<Card title='Thông số kỹ thuật' desc='Chia thành các nhóm, mỗi nhóm có tiêu đề và nội dung.'>
				{f.specifications.map((s, i) => (
					<div key={i} className='mb-4 rounded-md border border-slate-200 p-3'>
						<div className='mb-2 flex items-center gap-2'>
							<input className={inputCls} placeholder='Tiêu đề nhóm (ví dụ: Hiệu suất)' value={s.title} onChange={(e) => setSpec(i, 'title', e.target.value)} />
							<RowTools index={i} count={f.specifications.length} onMove={(a, b) => set('specifications', move(f.specifications, a, b))} onRemove={(k) => set('specifications', f.specifications.filter((_, j) => j !== k))} />
						</div>
						<MarkdownField label='Nội dung' value={s.desc} onChange={(v) => setSpec(i, 'desc', v)} rows={6} hint={MD_HINT} />
					</div>
				))}
				<button type='button' className={btnGhost} onClick={() => set('specifications', [...f.specifications, { title: '', desc: '' }])}>
					+ Thêm nhóm thông số
				</button>
			</Card>

			<Card title='Tài liệu tải về' desc='Catalogue, hướng dẫn sử dụng… Có thể tải PDF (tối đa khoảng 4MB) hoặc dán link có sẵn.'>
				{f.documents.map((d, i) => (
					<div key={i} className='mb-3 flex flex-col gap-2 rounded-md border border-slate-200 p-3 md:flex-row md:items-start'>
						<input className={inputCls} placeholder='Tên tài liệu' value={d.title} onChange={(e) => setDoc(i, 'title', e.target.value)} />
						<input className={inputCls} placeholder='Đường link file' value={d.href} onChange={(e) => setDoc(i, 'href', e.target.value)} />
						<div className='flex items-start gap-2'>
							<UploadButton accept='application/pdf' onDone={({ url }, file) => setF((s) => ({ ...s, documents: s.documents.map((x, j) => (j === i ? { title: x.title || file.name.replace(/\.pdf$/i, ''), href: url } : x)) }))}>
								Tải PDF
							</UploadButton>
							<MediaPickerButton kind='pdf' onPick={([file]) => setF((s) => ({ ...s, documents: s.documents.map((x, j) => (j === i ? { title: x.title || file.name.replace(/\.pdf$/i, ''), href: file.url } : x)) }))} />
							<RowTools index={i} count={f.documents.length} onMove={(a, b) => set('documents', move(f.documents, a, b))} onRemove={(k) => set('documents', f.documents.filter((_, j) => j !== k))} />
						</div>
					</div>
				))}
				<button type='button' className={btnGhost} onClick={() => set('documents', [...f.documents, { title: '', href: '' }])}>
					+ Thêm tài liệu
				</button>
			</Card>

			<Card title='Ảnh minh họa thêm' desc='Hiện ở phần “Hình ảnh” cuối trang sản phẩm.'>
				<div className='grid gap-3 sm:grid-cols-2 md:grid-cols-3'>
					{f.assets.map((a, i) => (
						<div key={i} className='rounded-md border border-slate-200 p-2'>
							<div className='flex h-28 items-center justify-center overflow-hidden rounded bg-slate-50'>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={a} alt='' className='max-h-full max-w-full object-contain' />
							</div>
							<div className='mt-2 flex justify-end'>
								<RowTools index={i} count={f.assets.length} onMove={(x, y) => set('assets', move(f.assets, x, y))} onRemove={(k) => set('assets', f.assets.filter((_, j) => j !== k))} />
							</div>
						</div>
					))}
				</div>
				<div className='mt-3 flex flex-wrap items-start gap-2'>
					<UploadButton multiple accept='image/jpeg,image/png,image/webp,image/gif,image/avif' onDone={({ url }) => setF((s) => ({ ...s, assets: [...s.assets, url] }))}>
						+ Tải ảnh lên
					</UploadButton>
					<MediaPickerButton kind='image' multiple onPick={(items) => setF((s) => ({ ...s, assets: [...s.assets, ...items.map((x) => x.url)] }))}>
						+ Chọn từ kho
					</MediaPickerButton>
					<button type='button' className={btnGhost} onClick={() => { const u = window.prompt('Dán đường link ảnh:'); if (u && u.trim()) set('assets', [...f.assets, u.trim()]) }}>
						+ Thêm bằng link
					</button>
				</div>
			</Card>

			<details className='mb-5 rounded-lg border border-slate-200 bg-white p-5'>
				<summary className='cursor-pointer text-base font-semibold text-slate-900'>Nút liên hệ riêng (không bắt buộc)</summary>
				<p className='mt-2 mb-4 text-sm text-slate-500'>Mặc định mỗi sản phẩm có nút gọi hotline. Điền cả hai ô dưới đây nếu muốn thay bằng nút khác (ví dụ chuyển sang sản phẩm đời mới).</p>
				<div className='grid gap-x-4 sm:grid-cols-2'>
					<Field label='Chữ trên nút'>
						<input className={inputCls} value={f.cta_label || ''} onChange={(e) => set('cta_label', e.target.value)} />
					</Field>
					<Field label='Đường dẫn khi bấm'>
						<input className={inputCls} value={f.cta_href || ''} onChange={(e) => set('cta_href', e.target.value)} placeholder='/products/...' />
					</Field>
				</div>
			</details>

			<details className='mb-5 rounded-lg border border-slate-200 bg-white p-5'>
				<summary className='cursor-pointer text-base font-semibold text-slate-900'>Thông tin SEO (không bắt buộc)</summary>
				<p className='mt-2 mb-4 text-sm text-slate-500'>Để trống thì web dùng tên sản phẩm làm tiêu đề.</p>
				<Field label='Tiêu đề hiển thị trên Google'>
					<input className={inputCls} value={f.seo_title || ''} onChange={(e) => set('seo_title', e.target.value)} />
					<CharCount value={f.seo_title || ''} max={60} />
				</Field>
				<Field label='Mô tả hiển thị trên Google'>
					<textarea className={inputCls} rows={3} value={f.seo_description || ''} onChange={(e) => set('seo_description', e.target.value)} />
					<CharCount value={f.seo_description || ''} max={160} />
				</Field>
			</details>

			<SaveBar saving={saving} deleting={deleting} message={msg} onDelete={isNew ? undefined : onDelete}>
				<Link href='/admin/products' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
