import { getProducts, getIndustries } from '@/lib/data';
import { productPath, industryPath, articlePath } from '@/lib/paths';
import { getArticles } from '@/lib/articles';
import { getFaqs } from '@/lib/faqs';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic'

const toDate = (v) => (v ? new Date(v) : undefined)

function getProductsRoutes(PRODUCTS) {
  return PRODUCTS.map((product) => ({
    url: `${SITE_URL}${productPath(product)}`,
    lastModified: toDate(product.updatedAt),
    changeFrequency: 'yearly',
    priority: 0.8,
  }));
}

function getIndustriesRoutes(INDUSTRIES) {
  return INDUSTRIES.map((industry) => ({
    url: `${SITE_URL}${industryPath(industry)}`,
    lastModified: toDate(industry.updatedAt),
    changeFrequency: 'yearly',
    priority: 0.5,
  }));
}

const staticRoutes = [
  { url: SITE_URL, changeFrequency: 'yearly', priority: 1 },
  { url: `${SITE_URL}/products`, changeFrequency: 'yearly', priority: 1 },
  { url: `${SITE_URL}/industries`, changeFrequency: 'yearly', priority: 1 },
  { url: `${SITE_URL}/about`, changeFrequency: 'yearly', priority: 0.6 },
  { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.6 },
];

export default async function sitemap() {
  try {
    const [products, industries, articles, faqs] = await Promise.all([getProducts(), getIndustries(), getArticles(), getFaqs()]);
    const blogRoutes = articles.length
      ? [
          { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 },
          ...articles.map((a) => ({ url: `${SITE_URL}${articlePath(a)}`, lastModified: toDate(a.updatedAt), changeFrequency: 'monthly', priority: 0.6 })),
        ]
      : [];
    const faqRoutes = faqs.length ? [{ url: `${SITE_URL}/faq`, changeFrequency: 'monthly', priority: 0.5 }] : []
    return [...staticRoutes, ...faqRoutes, ...getProductsRoutes(products), ...getIndustriesRoutes(industries), ...blogRoutes];
  } catch (e) {
    // Nếu cơ sở dữ liệu tạm thời lỗi, vẫn trả về các trang tĩnh thay vì lỗi 500.
    console.error('[sitemap] Không đọc được dữ liệu:', e.message)
    return staticRoutes
  }
}
