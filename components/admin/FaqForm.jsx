'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { saveFaq, deleteFaq } from '@/app/admin/actions'
import { Card, Field, MarkdownField, MD_HINT, SaveBar, inputCls, btnGhost } from './ui'

export default function FaqForm({ initial, products }) {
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
		const r = await saveFaq(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		if (isNew) {
			router.push('/admin/faqs')
			router.refresh()
		} else {
			setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
			router.refresh()
		}
	}

	async function onDelete() {
		if (!window.confirm('Xóa câu hỏi này? Không thể hoàn tác.')) return
		setDeleting(true)
		const r = await deleteFaq(f.id)
		if (!r.ok) {
			setDeleting(false)
			return setMsg({ type: 'error', text: r.error })
		}
		router.push('/admin/faqs')
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Nội dung'>
				<Field label='Câu hỏi' required>
					<input className={inputCls} value={f.question} onChange={(e) => set('question', e.target.value)} />
				</Field>
				<Field label='Câu trả lời' required hint={MD_HINT}>
					<MarkdownField value={f.answer} onChange={(v) => set('answer', v)} />
				</Field>
				<Field label='Hiện ở sản phẩm' hint='Chọn “Chung” nếu chỉ muốn hiện ở trang Câu hỏi thường gặp.'>
					<select className={inputCls} value={f.product_id} onChange={(e) => set('product_id', e.target.value)}>
						<option value=''>Chung (trang /faq)</option>
						{products.map((p) => (
							<option key={p.id} value={p.id}>{p.name}</option>
						))}
					</select>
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
				<Link href='/admin/faqs' className={btnGhost}>Quay lại danh sách</Link>
			</SaveBar>
		</form>
	)
}
