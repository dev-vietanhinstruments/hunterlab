import { db, isDbConfigured } from './supabase'
import { PARTNERS, PARTNER_NAMES, STANDARDS } from '@/consts/homepage'

const DEFAULT_PARTNERS = PARTNERS.map((logo, i) => ({ name: PARTNER_NAMES[i] || `Đối tác ${i + 1}`, logo, link: '' }))
const DEFAULT_STANDARDS = STANDARDS.map((x) => ({ name: x.name.toUpperCase(), description: x.desc, logo: x.image }))

// Bảng trống hoặc lỗi → danh sách mặc định. Bảng có dữ liệu → chỉ hiện mục đã đăng.
async function load(table, map, fallback) {
	if (!isDbConfigured()) return fallback
	try {
		const { data, error } = await db().from(table).select('*').order('sort_order').order('id')
		if (error) throw new Error(error.message)
		if (!data.length) return fallback
		return data.filter((r) => r.published).map(map)
	} catch (e) {
		console.error(`[${table}] Không đọc được, dùng mặc định:`, e.message)
		return fallback
	}
}

export const getPartners = () =>
	load('partners', (r) => ({ name: r.name, logo: r.logo, link: r.link || '' }), DEFAULT_PARTNERS)

export const getStandards = () =>
	load('standards', (r) => ({ name: r.name, description: r.description || '', logo: r.logo || '' }), DEFAULT_STANDARDS)
