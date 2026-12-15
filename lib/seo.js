import { permanentRedirect } from 'next/navigation'
import { SITE_URL } from '@/lib/site'

// Đổi đường dẫn tương đối thành đầy đủ (https://hunterlab.vn/...)
export const abs = (u) => (u && u.startsWith('/') ? SITE_URL + u : u || undefined)

// Cắt chuỗi cho mô tả ngắn (bỏ ký hiệu định dạng)
export const plain = (s, n = 200) => {
	const t = String(s || '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/[*_#>`]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
	return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t
}

// Nếu tên đã đổi nhưng người dùng vào link cũ (cùng mã số) thì chuyển hướng 301 sang link mới.
export function redirectIfStale(currentSlugPath, expectedPath) {
	if (decodeURIComponent(currentSlugPath) !== expectedPath) permanentRedirect(expectedPath)
}

export function breadcrumbLd(items) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((it, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: it.name,
			item: abs(it.path),
		})),
	}
}

export function organizationLd(settings) {
	const sameAs = [settings.facebook, settings.linkedin, settings.youtube].filter(Boolean)
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': `${SITE_URL}/#organization`,
		name: settings.company_name,
		url: SITE_URL,
		logo: abs(settings.logo_url) || `${SITE_URL}/logo_vietanh.webp`,
		email: settings.email || undefined,
		telephone: settings.hotline || undefined,
		contactPoint: settings.hotline
			? [{ '@type': 'ContactPoint', telephone: settings.hotline, contactType: 'sales', areaServed: 'VN', availableLanguage: 'vi' }]
			: undefined,
		address: (settings.branches || [])
			.filter((b) => b.address)
			.map((b) => ({ '@type': 'PostalAddress', streetAddress: b.address, addressCountry: 'VN' })),
		sameAs: sameAs.length ? sameAs : undefined,
	}
}

export function websiteLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': `${SITE_URL}/#website`,
		url: SITE_URL,
		name: 'Thiết bị HunterLab - Phân phối bởi Việt Anh',
		inLanguage: 'vi',
		publisher: { '@id': `${SITE_URL}/#organization` },
	}
}
