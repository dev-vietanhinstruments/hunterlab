import { getProducts, getIndustries } from '@/lib/data'
import { getArticles } from '@/lib/articles'
import { getFaqs } from '@/lib/faqs'
import { getSettings } from '@/lib/settings'
import { productPath, industryPath, articlePath } from '@/lib/paths'
import { SITE_URL } from '@/lib/site'
import { plain } from '@/lib/seo'

export const revalidate = 3600

// Tệp giới thiệu website cho các công cụ AI (chuẩn llms.txt).
export async function GET() {
	const settings = await getSettings()
	let products = [], industries = [], articles = [], faqs = []
	try {
		;[products, industries, articles, faqs] = await Promise.all([getProducts(), getIndustries(), getArticles(), getFaqs()])
	} catch (e) {
		console.error('[llms.txt] Không đọc được dữ liệu:', e.message)
	}
	const lines = [
		'# Thiết bị HunterLab - Phân phối bởi Việt Anh',
		'',
		`> Website giới thiệu thiết bị đo màu HunterLab tại Việt Nam do ${settings.company_name} phân phối. Liên hệ tư vấn: ${settings.hotline}${settings.email ? ', ' + settings.email : ''}.`,
		'',
		'## Trang chính',
		`- [Trang chủ](${SITE_URL}/)`,
		`- [Sản phẩm](${SITE_URL}/products)`,
		`- [Lĩnh vực](${SITE_URL}/industries)`,
		`- [Giới thiệu](${SITE_URL}/about)`,
		`- [Liên hệ](${SITE_URL}/contact)`,
	]
	if (products.length) {
		lines.push('', '## Sản phẩm')
		products.forEach((p) => lines.push(`- [${p.name}](${SITE_URL}${productPath(p)})${p.seoDescription ? ': ' + plain(p.seoDescription, 160) : ''}`))
	}
	if (industries.length) {
		lines.push('', '## Lĩnh vực')
		industries.forEach((i) => lines.push(`- [${i.name}](${SITE_URL}${industryPath(i)})`))
	}
	if (articles.length) {
		lines.push('', '## Bài viết')
		articles.forEach((a) => lines.push(`- [${a.title}](${SITE_URL}${articlePath(a)})${a.excerpt ? ': ' + plain(a.excerpt, 160) : ''}`))
	}
	if (faqs.length) lines.push('', '## Câu hỏi thường gặp', `- [Câu hỏi thường gặp](${SITE_URL}/faq)`)
	return new Response(lines.join('\n') + '\n', {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	})
}
