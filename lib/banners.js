import { db, isDbConfigured } from './supabase'
import { DEFAULT_BANNERS } from '@/consts/homepage'

// Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD
export const todayVN = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })

// Banner đang hiệu lực: đã đăng, đã đến ngày bắt đầu, chưa quá ngày kết thúc (để trống = luôn hiện)
export const isActive = (b, today = todayVN()) =>
	b.published !== false && (!b.start || b.start <= today) && (!b.end || b.end >= today)

const toBanner = (r) => ({
	id: r.id,
	title: r.title || '',
	image: r.image,
	imageMobile: r.image_mobile || '',
	link: r.link || '',
	start: r.start_date || '',
	end: r.end_date || '',
	published: r.published,
})

// placement: 'home' (trang chủ) | 'inner' (trang Sản phẩm, Lĩnh vực)
// Bảng trống hoặc lỗi → banner mặc định. Bảng có dữ liệu → chỉ hiện banner đang hiệu lực.
export async function getBanners(placement) {
	if (!isDbConfigured()) return DEFAULT_BANNERS[placement]
	try {
		const { data, error } = await db().from('banners').select('*').order('sort_order').order('id')
		if (error) throw new Error(error.message)
		if (!data.length) return DEFAULT_BANNERS[placement]
		return data.filter((r) => r.placement === placement).map(toBanner).filter((b) => isActive(b))
	} catch (e) {
		console.error('[banners] Không đọc được banner, dùng mặc định:', e.message)
		return DEFAULT_BANNERS[placement]
	}
}
