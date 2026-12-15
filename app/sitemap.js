import { getProducts, getIndustries } from '@/lib/data';
import { productPath, industryPath } from '@/lib/paths';

export const dynamic = 'force-dynamic'


function getProductsRoutes(PRODUCTS) {
  return PRODUCTS.map((product) => ({
    url: `https://hunterlab-vietanh.vercel.app${productPath(product)}`,
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 0.8,
  }));
}

function getIndustriesRoutes(INDUSTRIES) {
  return INDUSTRIES.map((industry) => ({
    url: `https://hunterlab-vietanh.vercel.app${industryPath(industry)}`,
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 0.5,
  }));
}

const staticRoutes = [
  {
    url: 'https://hunterlab-vietanh.vercel.app',
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 1,
  },
  {
    url: 'https://hunterlab-vietanh.vercel.app/products',
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 1,
  },
  {
    url: 'https://hunterlab-vietanh.vercel.app/industries',
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 1,
  },
  {
    url: 'https://hunterlab-vietanh.vercel.app/about',
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 0.6,
  },
  {
    url: 'https://hunterlab-vietanh.vercel.app/contact',
    lastModified: new Date(),
    changeFrequency: 'yearly',
    priority: 0.6,
  },
];

export default async function sitemap() {
  const [products, industries] = await Promise.all([getProducts(), getIndustries()]);
  const dynamicRoutes = [...getProductsRoutes(products), ...getIndustriesRoutes(industries)];

  return [...staticRoutes, ...dynamicRoutes];
}