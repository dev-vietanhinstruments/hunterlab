import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'
import RenderMarkdownBlock from '@/components/RenderBlock'
import ProductCard, { IndustryCard } from '@/components/Card'
import { getArticle, getArticleCategories } from '@/lib/articles'
import { getProducts, getIndustries } from '@/lib/data'
import { productPath, industryPath, articlePath } from '@/lib/paths'
import { SITE_URL } from '@/lib/site'
import { redirectIfStale } from '@/lib/seo'

export const revalidate = 3600

const idOf = (slug) => slug.split('-a.')[1]

export async function generateMetadata({ params }) {
	const a = await getArticle(idOf(params.slug))
	if (!a) return {}
	return {
		title: a.seoTitle || a.title,
		description: a.seoDescription || a.excerpt || undefined,
		alternates: { canonical: `${SITE_URL}${articlePath(a)}` },
		openGraph: a.cover ? { images: [a.cover] } : undefined,
	}
}

export default async function Page({ params }) {
	const a = await getArticle(idOf(params.slug))
	if (!a) notFound()
	redirectIfStale(`/blog/${params.slug}`, articlePath(a))
	const [categories, products, industries] = await Promise.all([getArticleCategories(), getProducts(), getIndustries()])
	const cat = categories.find((c) => c.id === a.categoryId)
	const relProducts = a.products.map((id) => products.find((p) => p.id === id)).filter(Boolean)
	const relIndustries = a.industries.map((id) => industries.find((i) => i.id === id)).filter(Boolean)
	const abs = (u) => (u && u.startsWith('/') ? SITE_URL + u : u)
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: a.title,
		datePublished: a.date,
		dateModified: a.updatedAt || a.date,
		...(a.cover ? { image: abs(a.cover) } : {}),
		...(a.excerpt ? { description: a.excerpt } : {}),
		mainEntityOfPage: `${SITE_URL}${articlePath(a)}`,
		publisher: { '@type': 'Organization', name: 'Công ty CP Thiết Bị Việt Anh', url: SITE_URL },
	}
	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
				<Section className='mt-8 sm:mt-12'>
					<nav className='text-sm text-slate-500 mb-4'>
						<Link href='/blog' className='hover:underline'>Bài viết</Link>
						{cat && (<> / <Link href={`/blog/category/${cat.tag}`} className='hover:underline'>{cat.name}</Link></>)}
					</nav>
					<h1 className='text-3xl sm:text-4xl font-bold text-primary mb-2'>{a.title}</h1>
					<p className='text-sm text-slate-500 mb-6'>{new Date(a.date + 'T00:00:00').toLocaleDateString('vi-VN')}</p>
					{a.cover && (
						// eslint-disable-next-line @next/next/no-img-element
						<img src={a.cover} alt={a.title} className='w-full max-w-4xl h-auto rounded-md mb-6' />
					)}
					<RenderMarkdownBlock content={a.content} className='text-base lg:text-lg max-w-4xl' />
				</Section>
				{relProducts.length > 0 && (
					<Section>
						<Section.Heading>Sản phẩm liên quan</Section.Heading>
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
							{relProducts.map((p) => (
								<ProductCard key={p.id} name={p.name} image={p.image} href={productPath(p)} />
							))}
						</div>
					</Section>
				)}
				{relIndustries.length > 0 && (
					<Section>
						<Section.Heading>Lĩnh vực liên quan</Section.Heading>
						<div className='grid grid-cols-2 md:grid-cols-3 gap-6'>
							{relIndustries.map((i) => (
								<IndustryCard key={i.id} name={i.name} image={i.icon} href={industryPath(i)} />
							))}
						</div>
					</Section>
				)}
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
