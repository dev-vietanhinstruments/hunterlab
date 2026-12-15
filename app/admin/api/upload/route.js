import { NextResponse } from 'next/server'
import { isAdmin } from '@/lib/auth'
import { db, isDbConfigured, MEDIA_BUCKET } from '@/lib/supabase'
import toLowerCaseNonAccentVietnamese from '@/utils/nonAccentVietnamese'

export const runtime = 'nodejs'

const TYPES = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp',
	'image/gif': 'gif',
	'image/avif': 'avif',
	'image/svg+xml': 'svg',
	'application/pdf': 'pdf',
}
const MAX_BYTES = 4 * 1024 * 1024 // Vercel giới hạn ~4,5MB mỗi lần gửi

export async function POST(request) {
	if (!(await isAdmin())) {
		return NextResponse.json({ error: 'Chưa đăng nhập.' }, { status: 401 })
	}
	if (!isDbConfigured()) {
		return NextResponse.json({ error: 'Chưa kết nối Supabase.' }, { status: 500 })
	}
	let file
	try {
		file = (await request.formData()).get('file')
	} catch {
		return NextResponse.json({ error: 'File gửi lên không hợp lệ.' }, { status: 400 })
	}
	if (!file || typeof file === 'string') {
		return NextResponse.json({ error: 'Chưa chọn file.' }, { status: 400 })
	}
	const ext = TYPES[file.type]
	if (!ext) {
		return NextResponse.json(
			{ error: 'Chỉ nhận ảnh (JPG, PNG, WebP, GIF, AVIF, SVG) hoặc PDF.' },
			{ status: 400 }
		)
	}
	if (file.size > MAX_BYTES) {
		return NextResponse.json(
			{ error: 'File lớn hơn 4MB. Hãy nén nhỏ lại, hoặc dán đường link nếu file đã nằm ở nơi khác.' },
			{ status: 413 }
		)
	}

	const base = toLowerCaseNonAccentVietnamese(file.name.replace(/\.[^.]+$/, ''))
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60) || 'file'
	const name = `${Date.now().toString(36)}-${base}.${ext}`

	const c = db({ fresh: true })
	const { error } = await c.storage
		.from(MEDIA_BUCKET)
		.upload(name, Buffer.from(await file.arrayBuffer()), {
			contentType: file.type,
			cacheControl: '31536000',
			upsert: false,
		})
	if (error) {
		const hint = /bucket/i.test(error.message)
			? ' (Chưa có kho "media" — hãy chạy file supabase/schema.sql.)'
			: ''
		return NextResponse.json({ error: error.message + hint }, { status: 500 })
	}
	const { data } = c.storage.from(MEDIA_BUCKET).getPublicUrl(name)
	return NextResponse.json({ url: data.publicUrl, name })
}
