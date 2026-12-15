import { db, isDbConfigured } from './supabase'

// Câu hỏi đã đăng. Lỗi → danh sách trống (không làm hỏng trang khác).
export async function getFaqs({ productId } = {}) {
	if (!isDbConfigured()) return []
	try {
		const { data, error } = await db().from('faqs').select('*').eq('published', true).order('sort_order').order('id')
		if (error) throw new Error(error.message)
		const rows = data.map((r) => ({ id: r.id, question: r.question, answer: r.answer || '', productId: r.product_id }))
		if (productId === undefined) return rows
		return rows.filter((r) => String(r.productId) === String(productId))
	} catch (e) {
		console.error('[faqs] Không đọc được:', e.message)
		return []
	}
}
