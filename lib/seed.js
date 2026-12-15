import { PRODUCTS } from '@/consts/products'
import { INDUSTRIES } from '@/consts/industries'
import { CATEGORIES } from '@/consts/categories'
import { CATEGORY_EXTRA } from './seedData'

// Chuyển dữ liệu cũ (thư mục consts) thành các dòng để nhập vào cơ sở dữ liệu.
// Giữ nguyên id để đường dẫn các trang không bị đổi.
export function buildSeedRows() {
	const categories = CATEGORIES.map((c, i) => ({
		id: Number(c.id),
		tag: c.tag,
		name: CATEGORY_EXTRA[c.id]?.name || c.name,
		description: CATEGORY_EXTRA[c.id]?.description || null,
		show_in_industries: c.tag !== 'discontinued',
		sort_order: (i + 1) * 10,
	}))

	const industries = INDUSTRIES.map((i, idx) => ({
		id: Number(i.id),
		name: i.name,
		icon: i.icon || null,
		cover: i.cover || null,
		app_desc: i.application?.desc || null,
		app_items: i.application?.items || [],
		published: true,
		sort_order: (idx + 1) * 10,
	}))

	const products = PRODUCTS.map((p, idx) => ({
		id: Number(p.id),
		name: p.name,
		image: p.image || null,
		category_id: Number(p.category),
		industries: (p.industries || []).map(Number),
		description: p.desc || null,
		features: p.features || [],
		specifications: p.specifications || [],
		documents: p.documents || [],
		assets: p.assets || [],
		cta_label: p.ctaButton?.label || null,
		cta_href: p.ctaButton?.href || null,
		published: true,
		sort_order: (idx + 1) * 10,
	}))

	return { categories, industries, products }
}
