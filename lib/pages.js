import { db, isDbConfigured } from './supabase'
import { DEFAULT_SUPPORT_ITEMS } from '@/consts/pages'

// Đọc một trang tĩnh. Lỗi/không có → null (riêng khối hỗ trợ có mặc định).
export async function getPage(slug) {
	if (!isDbConfigured()) return null
	try {
		const { data, error } = await db().from('pages').select('*').eq('slug', slug).maybeSingle()
		if (error) throw new Error(error.message)
		return data
	} catch (e) {
		console.error(`[pages:${slug}] Không đọc được:`, e.message)
		return null
	}
}

// Trang nào đang được đăng (dùng cho liên kết ở chân trang)
export async function getPublishedPageSlugs() {
	if (!isDbConfigured()) return []
	try {
		const { data, error } = await db().from('pages').select('slug').eq('published', true)
		if (error) throw new Error(error.message)
		return data.map((r) => r.slug)
	} catch (e) {
		console.error('[pages] Không đọc được danh sách:', e.message)
		return []
	}
}

export async function getSupportItems() {
	const page = await getPage('support')
	const items = page?.extra?.items
	if (page && page.published && Array.isArray(items) && items.length) return items
	if (page && !page.published) return []
	return DEFAULT_SUPPORT_ITEMS
}
