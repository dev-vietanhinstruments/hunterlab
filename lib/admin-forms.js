// Dữ liệu ban đầu cho các form (chuẩn hóa null → chuỗi/mảng rỗng).
export const normProduct = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	image: r.image || '',
	category_id: r.category_id || '',
	industries: r.industries || [],
	description: r.description || '',
	features: r.features || [],
	specifications: r.specifications || [],
	documents: r.documents || [],
	assets: r.assets || [],
	cta_label: r.cta_label || '',
	cta_href: r.cta_href || '',
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
	seo_title: r.seo_title || '',
	seo_description: r.seo_description || '',
})

export const normIndustry = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	icon: r.icon || '',
	cover: r.cover || '',
	app_desc: r.app_desc || '',
	app_items: r.app_items || [],
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
	seo_title: r.seo_title || '',
	seo_description: r.seo_description || '',
})

export const normCategory = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	tag: r.tag || '',
	description: r.description || '',
	show_in_industries: r.show_in_industries !== false,
	sort_order: r.sort_order ?? 0,
})

export const normBanner = (r) => ({
	id: r.id ?? null,
	placement: r.placement || 'home',
	title: r.title || '',
	image: r.image || '',
	image_mobile: r.image_mobile || '',
	link: r.link || '',
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
	start_date: r.start_date || '',
	end_date: r.end_date || '',
})

export const normPartner = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	logo: r.logo || '',
	link: r.link || '',
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
})

export const normStandard = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	description: r.description || '',
	logo: r.logo || '',
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
})

export const normArticleCategory = (r) => ({
	id: r.id ?? null,
	name: r.name || '',
	tag: r.tag || '',
	description: r.description || '',
	sort_order: r.sort_order ?? 0,
})

export const normArticle = (r) => ({
	id: r.id ?? null,
	title: r.title || '',
	category_id: r.category_id ?? '',
	cover: r.cover || '',
	excerpt: r.excerpt || '',
	content: r.content || '',
	published: r.published === true,
	published_at: r.published_at || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
	seo_title: r.seo_title || '',
	seo_description: r.seo_description || '',
	products: r.products || [],
	industries: r.industries || [],
})

export async function nextSort(c, table) {
	const { data } = await c.from(table).select('sort_order').order('sort_order', { ascending: false }).limit(1)
	return (data?.[0]?.sort_order || 0) + 10
}

export const normFaq = (r) => ({
	id: r.id ?? null,
	question: r.question || '',
	answer: r.answer || '',
	product_id: r.product_id ?? '',
	published: r.published !== false,
	sort_order: r.sort_order ?? 0,
})
