import toLowerCaseNonAccentVietnamese from '@/utils/nonAccentVietnamese'

// Giữ nguyên cách tạo đường dẫn cũ để các link hiện có không bị đổi.
const slug = (name) =>
	toLowerCaseNonAccentVietnamese(name).replace(/\s+/g, '-')

export const productPath = (p) => `/products/${slug(p.name)}-p.${p.id}`
export const industryPath = (i) => `/industries/${slug(i.name)}-i.${i.id}`
