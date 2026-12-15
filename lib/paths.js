import toLowerCaseNonAccentVietnamese from '@/utils/nonAccentVietnamese'

// Giữ nguyên cách tạo đường dẫn cũ để các link hiện có không bị đổi.
const slug = (name) =>
	toLowerCaseNonAccentVietnamese(name).replace(/\s+/g, '-')

export const productPath = (p) => `/products/${slug(p.name)}-p.${p.id}`
export const industryPath = (i) => `/industries/${slug(i.name)}-i.${i.id}`

// Bài viết: /blog/<tiêu-đề-không-dấu>-a.<id> (chỉ chữ thường, số, gạch ngang)
export const articlePath = (a) => {
	const clean = toLowerCaseNonAccentVietnamese(a.title)
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80)
		.replace(/-+$/g, '')
	return `/blog/${clean || 'bai-viet'}-a.${a.id}`
}
