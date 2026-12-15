import { db, isDbConfigured } from './supabase'
import { todayVN } from './banners'

// Bài viết đã đăng và đã đến ngày đăng. Lỗi → danh sách trống (không làm hỏng các trang khác).
const toArticle = (r) => ({
	id: r.id,
	title: r.title,
	categoryId: r.category_id,
	cover: r.cover || '',
	excerpt: r.excerpt || '',
	content: r.content || '',
	date: r.published_at,
	seoTitle: r.seo_title || '',
	seoDescription: r.seo_description || '',
	products: (r.products || []).map(String),
	industries: (r.industries || []).map(String),
	updatedAt: r.updated_at || null,
})

export async function getArticles() {
	if (!isDbConfigured()) return []
	try {
		const { data, error } = await db()
			.from('articles')
			.select('*')
			.eq('published', true)
			.lte('published_at', todayVN())
			.order('published_at', { ascending: false })
			.order('id', { ascending: false })
		if (error) throw new Error(error.message)
		return data.map(toArticle)
	} catch (e) {
		console.error('[articles] Không đọc được:', e.message)
		return []
	}
}

export async function getArticle(id) {
	return (await getArticles()).find((a) => String(a.id) === String(id)) || null
}

export async function getArticleCategories() {
	if (!isDbConfigured()) return []
	try {
		const { data, error } = await db().from('article_categories').select('*').order('sort_order').order('id')
		if (error) throw new Error(error.message)
		return data.map((r) => ({ id: r.id, name: r.name, tag: r.tag, description: r.description || '' }))
	} catch (e) {
		console.error('[article_categories] Không đọc được:', e.message)
		return []
	}
}
