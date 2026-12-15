'use client'
import { useRef, useState } from 'react'
import { marked } from 'marked'
import { listMedia } from '@/app/admin/actions'

export const inputCls =
	'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100'

export const btnPrimary =
	'inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed'
export const btnGhost =
	'inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed'
export const btnDanger =
	'inline-flex items-center justify-center rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50'

export function Card({ title, desc, children }) {
	return (
		<section className='rounded-lg border border-slate-200 bg-white p-5 mb-5'>
			{title && <h2 className='text-base font-semibold text-slate-900'>{title}</h2>}
			{desc && <p className='mt-1 mb-4 text-sm text-slate-500'>{desc}</p>}
			{!desc && title && <div className='mb-4' />}
			{children}
		</section>
	)
}

export function Field({ label, hint, required, children, className = '' }) {
	return (
		<label className={`block mb-4 ${className}`}>
			<span className='block text-sm font-medium text-slate-800 mb-1'>
				{label}
				{required && <span className='text-red-600'> *</span>}
			</span>
			{children}
			{hint && <span className='block mt-1 text-xs text-slate-500'>{hint}</span>}
		</label>
	)
}

export function Notice({ type = 'info', children }) {
	const tone = {
		info: 'border-slate-200 bg-slate-50 text-slate-700',
		ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
		error: 'border-red-200 bg-red-50 text-red-800',
		warn: 'border-amber-200 bg-amber-50 text-amber-900',
	}[type]
	return <div className={`rounded-md border px-4 py-3 text-sm ${tone}`}>{children}</div>
}

export function CharCount({ value = '', max }) {
	const n = value.length
	return (
		<span className={`text-xs ${n > max ? 'text-amber-700' : 'text-slate-500'}`}>
			{n}/{max} ký tự
		</span>
	)
}

// ---------- tải file lên ----------
async function shrinkImage(file) {
	if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) return file
	try {
		const bmp = await createImageBitmap(file)
		const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
		const canvas = document.createElement('canvas')
		canvas.width = Math.round(bmp.width * scale)
		canvas.height = Math.round(bmp.height * scale)
		canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
		const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.85))
		if (blob && blob.size < file.size) {
			return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
		}
	} catch {}
	return file
}

export async function uploadFile(file) {
	const body = new FormData()
	body.append('file', await shrinkImage(file))
	let res
	try {
		res = await fetch('/admin/api/upload', { method: 'POST', body })
	} catch {
		throw new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.')
	}
	let json = {}
	try {
		json = await res.json()
	} catch {}
	if (!res.ok) {
		throw new Error(
			json.error ||
				(res.status === 413 ? 'File quá lớn (tối đa khoảng 4MB).' : 'Tải lên thất bại.')
		)
	}
	return json // { url, name }
}

export function UploadButton({ accept, onDone, children = 'Tải file lên', multiple = false, className = btnGhost }) {
	const ref = useRef(null)
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState('')

	async function onPick(e) {
		const files = Array.from(e.target.files || [])
		e.target.value = ''
		if (!files.length) return
		setBusy(true)
		setError('')
		try {
			for (const f of files) onDone(await uploadFile(f), f)
		} catch (err) {
			setError(err.message)
		}
		setBusy(false)
	}

	return (
		<span className='inline-flex flex-col'>
			<input ref={ref} type='file' accept={accept} multiple={multiple} className='hidden' onChange={onPick} />
			<button type='button' className={className} disabled={busy} onClick={() => ref.current?.click()}>
				{busy ? 'Đang tải lên…' : children}
			</button>
			{error && <span className='mt-1 text-xs text-red-700 max-w-xs'>{error}</span>}
		</span>
	)
}

// ---------- chọn lại file đã có trong Thư viện ảnh ----------
const IS_IMG = /\.(jpe?g|png|webp|gif|avif|svg)$/i
const IS_PDF = /\.pdf$/i

export function MediaPickerButton({ kind = 'image', multiple = false, onPick, children = 'Chọn từ kho', className = btnGhost }) {
	const [open, setOpen] = useState(false)
	const [files, setFiles] = useState([])
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [chosen, setChosen] = useState([])

	async function show() {
		setOpen(true)
		setChosen([])
		setError('')
		setLoading(true)
		const r = await listMedia()
		setLoading(false)
		if (!r.ok) return setError(r.error)
		setFiles(r.files.filter((f) => (kind === 'pdf' ? IS_PDF.test(f.name) : IS_IMG.test(f.name))))
	}

	function choose(f) {
		if (!multiple) {
			onPick([f])
			setOpen(false)
			return
		}
		setChosen((c) => (c.some((x) => x.url === f.url) ? c.filter((x) => x.url !== f.url) : [...c, f]))
	}

	function confirm() {
		onPick(chosen)
		setOpen(false)
	}

	return (
		<>
			<button type='button' className={className} onClick={show}>{children}</button>
			{open && (
				<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4' onClick={() => setOpen(false)}>
					<div className='flex max-h-[85vh] w-full max-w-3xl flex-col rounded-lg bg-white shadow-xl' onClick={(e) => e.stopPropagation()}>
						<div className='flex items-center justify-between border-b border-slate-200 px-4 py-3'>
							<h3 className='text-base font-semibold text-slate-900'>{kind === 'pdf' ? 'Chọn PDF từ kho' : 'Chọn ảnh từ kho'}</h3>
							<button type='button' className={btnGhost} onClick={() => setOpen(false)}>Đóng</button>
						</div>
						<div className='overflow-y-auto p-4'>
							{loading && <p className='text-sm text-slate-500'>Đang tải…</p>}
							{error && <p className='text-sm text-red-700'>{error}</p>}
							{!loading && !error && !files.length && (
								<p className='text-sm text-slate-500'>Kho chưa có file phù hợp. Hãy dùng nút “Tải lên” để thêm.</p>
							)}
							<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4'>
								{files.map((f) => {
									const on = chosen.some((x) => x.url === f.url)
									return (
										<button
											type='button'
											key={f.name}
											onClick={() => choose(f)}
											className={`rounded-md border p-2 text-left ${on ? 'border-primary ring-2 ring-primary/30' : 'border-slate-200 hover:border-slate-400'}`}
										>
											<span className='flex h-24 items-center justify-center overflow-hidden rounded bg-slate-50'>
												{kind === 'pdf' ? (
													<span className='text-sm text-slate-500'>PDF</span>
												) : (
													// eslint-disable-next-line @next/next/no-img-element
													<img src={f.url} alt='' className='max-h-full max-w-full object-contain' />
												)}
											</span>
											<span className='mt-1 block truncate text-xs text-slate-700' title={f.name}>{f.name}</span>
										</button>
									)
								})}
							</div>
						</div>
						{multiple && (
							<div className='flex items-center justify-end gap-3 border-t border-slate-200 px-4 py-3'>
								<span className='text-sm text-slate-500'>Đã chọn {chosen.length}</span>
								<button type='button' className={btnPrimary} disabled={!chosen.length} onClick={confirm}>Thêm vào</button>
							</div>
						)}
					</div>
				</div>
			)}
		</>
	)
}

const IMG_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml'

export function ImageField({ label, value, onChange, required, hint }) {
	return (
		<div className='mb-4'>
			<span className='block text-sm font-medium text-slate-800 mb-1'>
				{label}
				{required && <span className='text-red-600'> *</span>}
			</span>
			<div className='flex flex-col sm:flex-row gap-3'>
				<div className='flex h-32 w-full sm:w-40 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 overflow-hidden'>
					{value ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img src={value} alt='' className='max-h-full max-w-full object-contain' />
					) : (
						<span className='text-xs text-slate-400'>Chưa có ảnh</span>
					)}
				</div>
				<div className='flex-1 min-w-0'>
					<input
						className={inputCls}
						value={value || ''}
						onChange={(e) => onChange(e.target.value)}
						placeholder='Dán đường link ảnh, hoặc bấm “Tải ảnh lên”'
					/>
					<div className='mt-2 flex flex-wrap items-start gap-2'>
						<UploadButton accept={IMG_ACCEPT} onDone={({ url }) => onChange(url)}>
							Tải ảnh lên
						</UploadButton>
						<MediaPickerButton kind='image' onPick={([f]) => onChange(f.url)} />
						{value && (
							<button type='button' className={btnGhost} onClick={() => onChange('')}>
								Bỏ ảnh
							</button>
						)}
					</div>
					{hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
				</div>
			</div>
		</div>
	)
}

// ---------- danh sách có thể thêm / xóa / đổi thứ tự ----------
export function move(arr, from, to) {
	if (to < 0 || to >= arr.length) return arr
	const next = [...arr]
	const [item] = next.splice(from, 1)
	next.splice(to, 0, item)
	return next
}

export function RowTools({ index, count, onMove, onRemove }) {
	const b = 'rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-30'
	return (
		<div className='flex shrink-0 gap-1'>
			<button type='button' className={b} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label='Lên'>↑</button>
			<button type='button' className={b} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label='Xuống'>↓</button>
			<button type='button' className={`${b} text-red-700`} onClick={() => onRemove(index)} aria-label='Xóa'>Xóa</button>
		</div>
	)
}

export function StringListEditor({ items, onChange, placeholder, addLabel = 'Thêm dòng' }) {
	const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)))
	return (
		<div>
			{items.map((it, i) => (
				<div key={i} className='flex items-center gap-2 mb-2'>
					<input className={inputCls} value={it} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />
					<RowTools index={i} count={items.length} onMove={(a, b) => onChange(move(items, a, b))} onRemove={(k) => onChange(items.filter((_, j) => j !== k))} />
				</div>
			))}
			<button type='button' className={btnGhost} onClick={() => onChange([...items, ''])}>
				+ {addLabel}
			</button>
		</div>
	)
}

// ---------- ô nhập nội dung có xem trước ----------
export function MarkdownField({ label, value, onChange, rows = 6, hint, required }) {
	const [preview, setPreview] = useState(false)
	return (
		<div className='mb-4'>
			<div className='flex items-center justify-between mb-1'>
				<span className='text-sm font-medium text-slate-800'>
					{label}
					{required && <span className='text-red-600'> *</span>}
				</span>
				<button type='button' className='text-xs text-primary underline' onClick={() => setPreview(!preview)}>
					{preview ? 'Quay lại chỉnh sửa' : 'Xem trước'}
				</button>
			</div>
			{preview ? (
				<div
					className='min-h-[6rem] rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_strong]:font-semibold'
					dangerouslySetInnerHTML={{ __html: marked(value || '') }}
				/>
			) : (
				<textarea className={inputCls} rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)} />
			)}
			{hint && <p className='mt-1 text-xs text-slate-500'>{hint}</p>}
		</div>
	)
}

export const MD_HINT =
	'Mẹo: nhấn Enter 2 lần để sang đoạn mới. In đậm: **chữ cần đậm**. Danh sách: bắt đầu mỗi dòng bằng “- ”.'

// ---------- thanh lưu cố định ở cuối trang ----------
export function SaveBar({ saving, message, onDelete, deleting, children }) {
	return (
		<div className='sticky bottom-0 -mx-4 md:-mx-8 mt-2 border-t border-slate-200 bg-white/95 px-4 md:px-8 py-3 backdrop-blur'>
			<div className='flex flex-wrap items-center gap-3'>
				<button type='submit' className={btnPrimary} disabled={saving || deleting}>
					{saving ? 'Đang lưu…' : 'Lưu thay đổi'}
				</button>
				{children}
				{onDelete && (
					<button type='button' className={`${btnDanger} ml-auto`} disabled={saving || deleting} onClick={onDelete}>
						{deleting ? 'Đang xóa…' : 'Xóa'}
					</button>
				)}
			</div>
			{message && (
				<p className={`mt-2 text-sm ${message.type === 'error' ? 'text-red-700' : 'text-emerald-700'}`} role='status'>
					{message.text}
				</p>
			)}
		</div>
	)
}

export function PageHeader({ title, desc, action }) {
	return (
		<div className='mb-6 flex flex-wrap items-start justify-between gap-3'>
			<div>
				<h1 className='text-2xl font-semibold text-slate-900'>{title}</h1>
				{desc && <p className='mt-1 text-sm text-slate-600 max-w-2xl'>{desc}</p>}
			</div>
			{action}
		</div>
	)
}
