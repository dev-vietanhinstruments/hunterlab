'use server'

import { cookies } from 'next/headers'
import { createHash, timingSafeEqual } from 'node:crypto'
import { requireAdmin } from '@/lib/auth'
import { SESSION_COOKIE, SESSION_MAX_AGE, createToken } from '@/lib/session'
import { db, isDbConfigured, MEDIA_BUCKET } from '@/lib/supabase'
import { refreshPublicSite } from '@/lib/revalidate'
import { buildSeedRows } from '@/lib/seed'
import STATIC_MEDIA from '@/lib/static-media.json'

// ---------- tiện ích ----------
const fail = (error) => ({ ok: false, error })

async function run(fn) {
	try {
		await requireAdmin()
		if (!isDbConfigured()) {
			return fail('Chưa kết nối cơ sở dữ liệu. Xem hướng dẫn cài đặt ở trang Tổng quan.')
		}
		return await fn(db({ fresh: true }))
	} catch (e) {
		if (e.message === 'UNAUTHORIZED') {
			return fail('Phiên đăng nhập đã hết hạn. Hãy tải lại trang và đăng nhập lại.')
		}
		console.error('[admin]', e)
		return fail('Có lỗi xảy ra: ' + (e.message || 'không rõ nguyên nhân'))
	}
}

const str = (v) => (typeof v === 'string' ? v.trim() : '')
const strOrNull = (v) => str(v) || null
const int = (v, d = 0) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Math.trunc(Number(v)) : d)
const list = (v) => (Array.isArray(v) ? v : [])

async function nextId(c, table) {
	const { data, error } = await c
		.from(table)
		.select('id')
		.order('id', { ascending: false })
		.limit(1)
	if (error) throw new Error(error.message)
	return (data?.[0]?.id || 0) + 1
}

// ---------- đăng nhập ----------
const sha = (s) => createHash('sha256').update(String(s)).digest()
const same = (a, b) => timingSafeEqual(sha(a), sha(b))

export async function login({ email, password }) {
	const { ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET } = process.env
	if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SESSION_SECRET) {
		return fail('Chưa cài đặt tài khoản quản trị (thiếu ADMIN_EMAIL, ADMIN_PASSWORD hoặc SESSION_SECRET trên Vercel).')
	}
	const okEmail = same(str(email).toLowerCase(), ADMIN_EMAIL.trim().toLowerCase())
	const okPass = same(password || '', ADMIN_PASSWORD)
	if (!(okEmail && okPass)) {
		await new Promise((r) => setTimeout(r, 800)) // làm chậm việc đoán mật khẩu
		return fail('Email hoặc mật khẩu chưa đúng.')
	}
	cookies().set(SESSION_COOKIE, await createToken(SESSION_SECRET), {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: SESSION_MAX_AGE,
	})
	return { ok: true }
}

export async function logout() {
	cookies().delete(SESSION_COOKIE)
	return { ok: true }
}

// ---------- sản phẩm ----------
export async function saveProduct(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			image: str(input.image),
			category_id: int(input.category_id, 0),
			industries: [...new Set(list(input.industries).map((x) => int(x, 0)).filter(Boolean))],
			description: str(input.description),
			features: list(input.features).map(str).filter(Boolean),
			specifications: list(input.specifications)
				.map((s) => ({ title: str(s?.title), desc: str(s?.desc) }))
				.filter((s) => s.title || s.desc),
			documents: list(input.documents)
				.map((d) => ({ title: str(d?.title), href: str(d?.href) }))
				.filter((d) => d.href)
				.map((d) => ({ title: d.title || d.href, href: d.href })),
			assets: list(input.assets).map(str).filter(Boolean),
			cta_label: strOrNull(input.cta_label),
			cta_href: strOrNull(input.cta_href),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			seo_title: strOrNull(input.seo_title),
			seo_description: strOrNull(input.seo_description),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên sản phẩm.')
		if (!row.image) return fail('Vui lòng chọn ảnh đại diện cho sản phẩm.')
		if (!row.category_id) return fail('Vui lòng chọn danh mục.')
		if (!row.cta_label || !row.cta_href) {
			row.cta_label = null
			row.cta_href = null
		}
		const id = input.id ? int(input.id) : await nextId(c, 'products')
		const { error } = await c.from('products').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteProduct(id) {
	return run(async (c) => {
		const { error } = await c.from('products').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

export async function duplicateProduct(id) {
	return run(async (c) => {
		const { data, error } = await c.from('products').select('*').eq('id', int(id)).single()
		if (error || !data) return fail('Không tìm thấy sản phẩm cần nhân bản.')
		const newId = await nextId(c, 'products')
		const { created_at, updated_at, ...rest } = data
		const copy = {
			...rest,
			id: newId,
			name: `${data.name} (bản sao)`,
			published: false, // bản sao luôn là bản nháp, chưa hiện trên web
			sort_order: (data.sort_order || 0) + 1,
		}
		const { error: e2 } = await c.from('products').insert(copy)
		if (e2) return fail('Không nhân bản được: ' + e2.message)
		refreshPublicSite()
		return { ok: true, id: newId }
	})
}

// ---------- danh mục ----------
export async function saveCategory(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			tag: str(input.tag).toLowerCase(),
			description: strOrNull(input.description),
			show_in_industries: input.show_in_industries !== false,
			sort_order: int(input.sort_order, 0),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên danh mục.')
		if (!/^[a-z0-9-]+$/.test(row.tag)) {
			return fail('Mã đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (ví dụ: may-de-ban).')
		}
		const id = input.id ? int(input.id) : await nextId(c, 'categories')
		const { error } = await c.from('categories').upsert({ id, ...row })
		if (error) {
			if (error.code === '23505') return fail('Mã đường dẫn này đã được danh mục khác dùng.')
			return fail('Không lưu được: ' + error.message)
		}
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteCategory(id) {
	return run(async (c) => {
		const { count } = await c
			.from('products')
			.select('id', { count: 'exact', head: true })
			.eq('category_id', int(id))
		if (count > 0) {
			return fail(`Danh mục này còn ${count} sản phẩm. Hãy chuyển các sản phẩm sang danh mục khác trước khi xóa.`)
		}
		const { error } = await c.from('categories').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- banner ----------
const dateOrNull = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? str(v) : null)

export async function saveBanner(input) {
	return run(async (c) => {
		const row = {
			placement: input.placement === 'inner' ? 'inner' : 'home',
			title: str(input.title),
			image: str(input.image),
			image_mobile: strOrNull(input.image_mobile),
			link: strOrNull(input.link),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			start_date: dateOrNull(input.start_date),
			end_date: dateOrNull(input.end_date),
			updated_at: new Date().toISOString(),
		}
		if (!row.image) return fail('Vui lòng chọn ảnh banner.')
		if (row.start_date && row.end_date && row.end_date < row.start_date) {
			return fail('Ngày kết thúc phải sau ngày bắt đầu.')
		}
		const id = input.id ? int(input.id) : await nextId(c, 'banners')
		const { error } = await c.from('banners').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteBanner(id) {
	return run(async (c) => {
		const { error } = await c.from('banners').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- đối tác ----------
export async function savePartner(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			logo: str(input.logo),
			link: strOrNull(url(input.link)),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên đối tác.')
		if (!row.logo) return fail('Vui lòng chọn logo đối tác.')
		const id = input.id ? int(input.id) : await nextId(c, 'partners')
		const { error } = await c.from('partners').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deletePartner(id) {
	return run(async (c) => {
		const { error } = await c.from('partners').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- tiêu chuẩn ----------
export async function saveStandard(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			description: str(input.description),
			logo: strOrNull(input.logo),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên tiêu chuẩn.')
		const id = input.id ? int(input.id) : await nextId(c, 'standards')
		const { error } = await c.from('standards').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteStandard(id) {
	return run(async (c) => {
		const { error } = await c.from('standards').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- trang tĩnh ----------
const PAGE_SLUGS = ['about', 'privacy', 'terms', 'support']

export async function savePage(input) {
	return run(async (c) => {
		const slug = str(input.slug)
		if (!PAGE_SLUGS.includes(slug)) return fail('Trang không hợp lệ.')
		const row = {
			slug,
			title: str(input.title),
			published: input.published !== false,
			seo_title: strOrNull(input.seo_title),
			seo_description: strOrNull(input.seo_description),
			updated_at: new Date().toISOString(),
		}
		if (slug === 'support') {
			const items = list(input.items)
				.map((x) => ({ name: str(x?.name), icon: str(x?.icon), desc: str(x?.desc) }))
				.filter((x) => x.name)
			if (!items.length) return fail('Cần ít nhất một thẻ dịch vụ.')
			row.extra = { items }
			row.content = ''
			row.title = row.title || 'Khối dịch vụ hỗ trợ'
		} else {
			if (!row.title) return fail('Vui lòng nhập tiêu đề trang.')
			row.content = typeof input.content === 'string' ? input.content : ''
		}
		const { error } = await c.from('pages').upsert(row)
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- danh mục bài viết ----------
export async function saveArticleCategory(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			tag: str(input.tag).toLowerCase(),
			description: strOrNull(input.description),
			sort_order: int(input.sort_order, 0),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên danh mục.')
		if (!/^[a-z0-9-]+$/.test(row.tag)) {
			return fail('Mã đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang (ví dụ: tin-tuc).')
		}
		const id = input.id ? int(input.id) : await nextId(c, 'article_categories')
		const { error } = await c.from('article_categories').upsert({ id, ...row })
		if (error) {
			if (error.code === '23505') return fail('Mã đường dẫn này đã được danh mục khác dùng.')
			return fail('Không lưu được: ' + error.message)
		}
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteArticleCategory(id) {
	return run(async (c) => {
		const { count } = await c.from('articles').select('id', { count: 'exact', head: true }).eq('category_id', int(id))
		if (count > 0) return fail(`Danh mục này còn ${count} bài viết. Hãy chuyển các bài sang danh mục khác trước khi xóa.`)
		const { error } = await c.from('article_categories').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- bài viết ----------
export async function saveArticle(input) {
	return run(async (c) => {
		const row = {
			title: str(input.title),
			category_id: input.category_id ? int(input.category_id) : null,
			cover: strOrNull(input.cover),
			excerpt: strOrNull(input.excerpt),
			content: typeof input.content === 'string' ? input.content : '',
			published: input.published === true,
			published_at: dateOrNull(input.published_at) || new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
			seo_title: strOrNull(input.seo_title),
			seo_description: strOrNull(input.seo_description),
			products: list(input.products).map((x) => int(x)).filter(Boolean),
			industries: list(input.industries).map((x) => int(x)).filter(Boolean),
			updated_at: new Date().toISOString(),
		}
		if (!row.title) return fail('Vui lòng nhập tiêu đề bài viết.')
		const id = input.id ? int(input.id) : await nextId(c, 'articles')
		const { error } = await c.from('articles').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteArticle(id) {
	return run(async (c) => {
		const { error } = await c.from('articles').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- lĩnh vực ----------
export async function saveIndustry(input) {
	return run(async (c) => {
		const row = {
			name: str(input.name),
			icon: str(input.icon),
			cover: strOrNull(input.cover),
			app_desc: strOrNull(input.app_desc),
			app_items: list(input.app_items).map(str).filter(Boolean),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			seo_title: strOrNull(input.seo_title),
			seo_description: strOrNull(input.seo_description),
			updated_at: new Date().toISOString(),
		}
		if (!row.name) return fail('Vui lòng nhập tên lĩnh vực.')
		if (!row.icon) return fail('Vui lòng chọn biểu tượng (icon) cho lĩnh vực.')
		const id = input.id ? int(input.id) : await nextId(c, 'industries')
		const { error } = await c.from('industries').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteIndustry(id) {
	return run(async (c) => {
		const n = int(id)
		// gỡ lĩnh vực này khỏi các sản phẩm đang dùng nó
		const { data: prods, error: e1 } = await c
			.from('products')
			.select('id, industries')
			.contains('industries', [n])
		if (e1) return fail('Không xóa được: ' + e1.message)
		for (const p of prods || []) {
			const { error } = await c
				.from('products')
				.update({ industries: p.industries.filter((x) => x !== n) })
				.eq('id', p.id)
			if (error) return fail('Không xóa được: ' + error.message)
		}
		const { error } = await c.from('industries').delete().eq('id', n)
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- thư viện ảnh ----------
export async function deleteMedia(name) {
	return run(async (c) => {
		const { error } = await c.storage.from(MEDIA_BUCKET).remove([String(name)])
		if (error) return fail('Không xóa được: ' + error.message)
		return { ok: true }
	})
}

export async function listMedia() {
	return run(async (c) => {
		const { data, error } = await c.storage
			.from(MEDIA_BUCKET)
			.list('', { limit: 300, sortBy: { column: 'created_at', order: 'desc' } })
		if (error) return fail('Chưa mở được kho ảnh: ' + error.message)
		const files = data
			.filter((f) => f.id)
			.map((f) => ({
				name: f.name,
				size: f.metadata?.size || 0,
				url: c.storage.from(MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl,
			}))
		// Ảnh có sẵn của web (nằm trong mã nguồn, chỉ để chọn lại): hiện sau ảnh đã tải lên
		return { ok: true, files: [...files, ...STATIC_MEDIA.map((f) => ({ name: f.name, size: f.size, url: f.url, builtin: true }))] }
	})
}

// ---------- cài đặt chung ----------
const url = (v) => {
	const t = str(v)
	return t && !/^https?:\/\//i.test(t) && !t.startsWith('/') ? 'https://' + t : t
}

export async function saveSettings(input) {
	return run(async (c) => {
		const i = input || {}
		const data = {
			company_name: str(i.company_name),
			hotline: str(i.hotline),
			email: str(i.email),
			zalo: str(i.zalo),
			website: url(i.website),
			logo_url: str(i.logo_url),
			facebook: url(i.facebook),
			linkedin: url(i.linkedin),
			youtube: url(i.youtube),
			ga_id: str(i.ga_id),
			branches: list(i.branches)
				.map((b) => ({ name: str(b?.name), address: str(b?.address), phone: str(b?.phone), map_url: url(b?.map_url) }))
				.filter((b) => b.name || b.address),
		}
		if (!data.company_name) return fail('Hãy nhập tên công ty.')
		if (!data.hotline) return fail('Hãy nhập số hotline.')
		if (data.ga_id && !/^G-[A-Z0-9]+$/i.test(data.ga_id)) return fail('Mã Analytics có dạng G-XXXXXXXXXX. Để trống nếu không dùng.')
		const { error } = await c.from('settings').upsert({ id: 1, data, updated_at: new Date().toISOString() })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}

// ---------- nhập dữ liệu mẫu từ web hiện tại ----------
export async function importSampleData() {
	return run(async (c) => {
		const [p, i, k] = await Promise.all([
			c.from('products').select('id', { count: 'exact', head: true }),
			c.from('industries').select('id', { count: 'exact', head: true }),
			c.from('categories').select('id', { count: 'exact', head: true }),
		])
		if (p.error || i.error || k.error) {
			return fail('Chưa đọc được các bảng dữ liệu. Bạn đã chạy file supabase/schema.sql chưa?')
		}
		if (p.count > 0 || i.count > 0 || k.count > 0) {
			return fail('Cơ sở dữ liệu đã có dữ liệu nên không nhập lại để tránh ghi đè.')
		}
		const rows = buildSeedRows()
		for (const [table, data] of [
			['categories', rows.categories],
			['industries', rows.industries],
			['products', rows.products],
		]) {
			const { error } = await c.from(table).insert(data)
			if (error) return fail(`Lỗi khi nhập bảng ${table}: ${error.message}`)
		}
		refreshPublicSite()
		return {
			ok: true,
			counts: {
				categories: rows.categories.length,
				industries: rows.industries.length,
				products: rows.products.length,
			},
		}
	})
}

// ---------- câu hỏi thường gặp ----------
export async function saveFaq(input) {
	return run(async (c) => {
		const row = {
			question: str(input.question),
			answer: str(input.answer),
			product_id: input.product_id === '' || input.product_id == null ? null : int(input.product_id),
			published: input.published !== false,
			sort_order: int(input.sort_order, 0),
			updated_at: new Date().toISOString(),
		}
		if (!row.question) return fail('Vui lòng nhập câu hỏi.')
		if (!row.answer) return fail('Vui lòng nhập câu trả lời.')
		const id = input.id ? int(input.id) : await nextId(c, 'faqs')
		const { error } = await c.from('faqs').upsert({ id, ...row })
		if (error) return fail('Không lưu được: ' + error.message)
		refreshPublicSite()
		return { ok: true, id }
	})
}

export async function deleteFaq(id) {
	return run(async (c) => {
		const { error } = await c.from('faqs').delete().eq('id', int(id))
		if (error) return fail('Không xóa được: ' + error.message)
		refreshPublicSite()
		return { ok: true }
	})
}
