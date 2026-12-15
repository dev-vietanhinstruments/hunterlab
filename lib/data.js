import { cache } from 'react'
import { db, isDbConfigured } from './supabase'
import { PRODUCTS as STATIC_PRODUCTS } from '@/consts/products'
import { INDUSTRIES as STATIC_INDUSTRIES } from '@/consts/industries'
import { CATEGORIES as STATIC_CATEGORIES } from '@/consts/categories'
import { CATEGORY_EXTRA } from './seedData'

// Lớp đọc dữ liệu cho web công khai.
// - Có kết nối Supabase và đã có dữ liệu → đọc từ cơ sở dữ liệu.
// - Chưa kết nối, hoặc cơ sở dữ liệu còn trống → dùng dữ liệu trong thư mục consts.
// - Đã kết nối nhưng đọc lỗi → báo lỗi (trang đã dựng sẵn vẫn được giữ nguyên).
// Dữ liệu trả về có cùng dạng với file consts cũ nên các trang gần như không phải sửa.

function fallbackCatalog() {
	const categories = STATIC_CATEGORIES.map((c, i) => ({
		id: c.id,
		tag: c.tag,
		name: CATEGORY_EXTRA[c.id]?.name || c.name,
		description: CATEGORY_EXTRA[c.id]?.description || '',
		showInIndustries: c.tag !== 'discontinued',
		sort: i,
	}))
	return {
		categories,
		industries: STATIC_INDUSTRIES,
		products: STATIC_PRODUCTS,
		source: 'static',
	}
}

const toCategory = (r) => ({
	id: String(r.id),
	tag: r.tag,
	name: r.name,
	description: r.description || '',
	showInIndustries: r.show_in_industries !== false,
	sort: r.sort_order,
})

const toProduct = (r) => ({
	id: String(r.id),
	name: r.name,
	image: r.image || '',
	category: String(r.category_id),
	industries: (r.industries || []).map(String),
	desc: r.description || '',
	features: r.features || [],
	specifications: r.specifications || [],
	documents: r.documents || [],
	assets: r.assets || [],
	ctaButton:
		r.cta_label && r.cta_href
			? { label: r.cta_label, href: r.cta_href }
			: undefined,
	seoTitle: r.seo_title || '',
	seoDescription: r.seo_description || '',
	updatedAt: r.updated_at || null,
})

const loadCatalog = cache(async () => {
	if (isDbConfigured()) {
		try {
			const c = db()
			const [cats, inds, prods] = await Promise.all([
				c.from('categories').select('*').order('sort_order').order('id'),
				c
					.from('industries')
					.select('*')
					.eq('published', true)
					.order('sort_order')
					.order('id'),
				c
					.from('products')
					.select('*')
					.eq('published', true)
					.order('sort_order')
					.order('id'),
			])
			const error = cats.error || inds.error || prods.error
			if (error) throw new Error(error.message)

			if (cats.data.length || prods.data.length) {
				const categories = cats.data.map(toCategory)
				const products = prods.data.map(toProduct)
				const visibleCats = new Set(
					categories.filter((x) => x.showInIndustries).map((x) => x.id)
				)
				const industries = inds.data.map((r) => {
					const id = String(r.id)
					return {
						id,
						name: r.name,
						icon: r.icon || '',
						cover: r.cover || '',
						application: { desc: r.app_desc || '', items: r.app_items || [] },
						// Sản phẩm hiện ở lĩnh vực = sản phẩm được gán lĩnh vực này
						// (trừ danh mục đã ngừng sản xuất)
						products: products
							.filter(
								(p) => p.industries.includes(id) && visibleCats.has(p.category)
							)
							.map((p) => p.id),
						seoTitle: r.seo_title || '',
						seoDescription: r.seo_description || '',
						updatedAt: r.updated_at || null,
					}
				})
				return { categories, industries, products, source: 'db' }
			}
		} catch (e) {
			// Đã kết nối cơ sở dữ liệu nhưng đọc lỗi (ví dụ dự án Supabase đang tạm dừng):
			// KHÔNG quay về dữ liệu cũ trong code, vì sẽ làm khách thấy bản cũ của website.
			// Báo lỗi để Next.js giữ nguyên trang mới nhất đã lưu sẵn và thử lại sau.
			console.error('[catalog] Không đọc được cơ sở dữ liệu:', e.message)
			throw e
		}
	}
	return fallbackCatalog()
})

export async function getCategories() {
	return (await loadCatalog()).categories
}
export async function getProducts() {
	return (await loadCatalog()).products
}
export async function getIndustries() {
	return (await loadCatalog()).industries
}
export async function getProduct(id) {
	return (await getProducts()).find((p) => p.id === String(id)) || null
}
export async function getIndustry(id) {
	return (await getIndustries()).find((i) => i.id === String(id)) || null
}
