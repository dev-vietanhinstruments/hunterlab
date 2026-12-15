'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveSettings } from '@/app/admin/actions'
import { Card, Field, ImageField, SaveBar, RowTools, move, inputCls, btnGhost } from './ui'

export default function SettingsForm({ initial }) {
	const router = useRouter()
	const [f, setF] = useState(initial)
	const [saving, setSaving] = useState(false)
	const [msg, setMsg] = useState(null)
	const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
	const setBranch = (i, k, v) => set('branches', f.branches.map((b, j) => (j === i ? { ...b, [k]: v } : b)))
	const text = (k, props = {}) => (
		<input className={inputCls} value={f[k] || ''} onChange={(e) => set(k, e.target.value)} {...props} />
	)

	async function onSubmit(e) {
		e.preventDefault()
		setSaving(true)
		setMsg(null)
		const r = await saveSettings(f)
		setSaving(false)
		if (!r.ok) return setMsg({ type: 'error', text: r.error })
		setMsg({ type: 'ok', text: 'Đã lưu. Trang web sẽ cập nhật ngay.' })
		router.refresh()
	}

	return (
		<form onSubmit={onSubmit}>
			<Card title='Thông tin công ty'>
				<Field label='Tên công ty' required>{text('company_name')}</Field>
				<div className='grid gap-x-4 sm:grid-cols-2'>
					<Field label='Hotline' required hint='Hiện ở đầu trang, chân trang, nút gọi nổi.'>{text('hotline')}</Field>
					<Field label='Số Zalo' hint='Số điện thoại Zalo, ví dụ 0937998390. Dùng cho nút Zalo nổi.'>{text('zalo')}</Field>
					<Field label='Email'>{text('email', { type: 'email' })}</Field>
					<Field label='Website công ty'>{text('website')}</Field>
				</div>
				<ImageField label='Logo công ty (tùy chọn)' value={f.logo_url} onChange={(v) => set('logo_url', v)} hint='Để trống sẽ dùng logo Việt Anh hiện tại ở đầu trang.' />
			</Card>

			<Card title='Chi nhánh' desc='Hiện ở chân trang và trang Liên hệ, theo thứ tự bên dưới.'>
				{f.branches.map((b, i) => (
					<div key={i} className='mb-4 rounded-md border border-slate-200 p-3'>
						<div className='mb-2 flex items-center justify-between'>
							<span className='text-sm font-medium text-slate-800'>Chi nhánh {i + 1}</span>
							<RowTools
								index={i}
								count={f.branches.length}
								onMove={(from, to) => set('branches', move(f.branches, from, to))}
								onRemove={(idx) => set('branches', f.branches.filter((_, j) => j !== idx))}
							/>
						</div>
						<div className='grid gap-x-4 sm:grid-cols-2'>
							<Field label='Tên chi nhánh'><input className={inputCls} value={b.name} onChange={(e) => setBranch(i, 'name', e.target.value)} /></Field>
							<Field label='Điện thoại (tùy chọn)'><input className={inputCls} value={b.phone || ''} onChange={(e) => setBranch(i, 'phone', e.target.value)} /></Field>
						</div>
						<Field label='Địa chỉ'><input className={inputCls} value={b.address} onChange={(e) => setBranch(i, 'address', e.target.value)} /></Field>
						<Field label='Liên kết bản đồ (tùy chọn)' hint='Dán liên kết Google Maps.'><input className={inputCls} value={b.map_url || ''} onChange={(e) => setBranch(i, 'map_url', e.target.value)} /></Field>
					</div>
				))}
				<button type='button' className={btnGhost} onClick={() => set('branches', [...f.branches, { name: '', address: '', phone: '', map_url: '' }])}>+ Thêm chi nhánh</button>
			</Card>

			<Card title='Mạng xã hội' desc='Để trống mạng nào thì biểu tượng đó sẽ ẩn.'>
				<Field label='Facebook'>{text('facebook')}</Field>
				<Field label='LinkedIn'>{text('linkedin')}</Field>
				<Field label='YouTube'>{text('youtube')}</Field>
			</Card>

			<Card title='Thống kê truy cập'>
				<Field label='Mã Google Analytics' hint='Dạng G-XXXXXXXXXX. Để trống nếu không dùng.'>{text('ga_id')}</Field>
			</Card>

			<SaveBar saving={saving} message={msg} />
		</form>
	)
}
