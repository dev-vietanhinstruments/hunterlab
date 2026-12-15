import { createClient } from '@supabase/supabase-js'

// Khóa bí mật của Supabase (dạng sb_secret_...). Vẫn nhận khóa service_role cũ nếu bạn đang dùng.
const secretKey = () =>
	process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

export function isDbConfigured() {
	return Boolean(process.env.SUPABASE_URL && secretKey())
}

// fresh = true  → luôn đọc dữ liệu mới nhất (dùng cho trang quản trị)
// fresh = false → cho phép Next.js lưu đệm (dùng cho trang công khai, nhanh hơn)
export function db({ fresh = false } = {}) {
	const customFetch = (url, options = {}) =>
		fetch(
			url,
			fresh
				? { ...options, cache: 'no-store' }
				: { ...options, next: { revalidate: 3600, tags: ['catalog'] } }
		)
	return createClient(
		process.env.SUPABASE_URL,
		secretKey(),
		{
			auth: { persistSession: false, autoRefreshToken: false },
			global: { fetch: customFetch },
		}
	)
}

export const MEDIA_BUCKET = 'media'
