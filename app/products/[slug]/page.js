import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import { getProducts, getProduct, getIndustries, getCategories } from '@/lib/data'
import { productPath, industryPath } from '@/lib/paths'
import { notFound } from 'next/navigation'
import Intro from '@/components/Layout/Intro'
import Section from '@/components/Layout/Section'
import Image from 'next/image'
import Button, { TagButton } from '@/components/Button'
import Link from 'next/link'
import { DocCard } from '@/components/Card'
import SupportSection from '@/components/SupportSection'
import RenderMarkdownBlock from '@/components/RenderBlock'
import { getSettings, telHref } from '@/lib/settings'
import JsonLd from '@/components/JsonLd'
import FaqList from '@/components/FaqList'
import { getFaqs } from '@/lib/faqs'
import { abs, plain, redirectIfStale, breadcrumbLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600


export async function generateMetadata({ params }) {
	const id = params.slug.split('-p.')[1]

	const product = await getProduct(id)
	if (!product) return {}

	return {
	  title: product.seoTitle || product.name,
	  ...(product.seoDescription ? { description: product.seoDescription } : {}),
	  alternates: { canonical: `${SITE_URL}${productPath(product)}` },
	  openGraph: {
	    title: product.seoTitle || product.name,
	    url: `${SITE_URL}${productPath(product)}`,
	    ...(product.image ? { images: [abs(product.image)] } : {}),
	  },
	}
}

export async function generateStaticParams() {
	const products = await getProducts()
	return products.map((product) => ({
		slug: productPath(product).replace('/products/', ''),
	}))
}

export default async function Page({ params }) {
	const id = params.slug.split('-p.')[1]

	const product = await getProduct(id)
	if (!product) notFound()
	redirectIfStale(`/products/${params.slug}`, productPath(product))
	const CATEGORIES = await getCategories()
	const INDUSTRIES = await getIndustries()
	const settings = await getSettings()
	const faqs = await getFaqs({ productId: product.id })
	const category = CATEGORIES.find(
		(category) => product.category === category.id
	) || { tag: '', name: 'Sản phẩm' }
	const industries = product.industries
	const specifications = product.specifications
	const assets = product.assets
	const documents = product.documents

	const industryRecords = industries
		.map((industry) => INDUSTRIES.find((indus) => indus.id === industry))
		.filter(Boolean)

	const productLd = {
		'@context': 'https://schema.org',
		'@type': 'Product',
		name: product.name,
		url: `${SITE_URL}${productPath(product)}`,
		...(product.image ? { image: abs(product.image) } : {}),
		description: product.seoDescription || plain(product.desc || product.features.join('. '), 300) || product.name,
		brand: { '@type': 'Brand', name: 'HunterLab' },
		category: category.name,
	}
	return (
		<div className='flex flex-col relative'>
			<JsonLd
				data={[
					productLd,
					breadcrumbLd([
						{ name: 'Trang chủ', path: '/' },
						{ name: 'Sản phẩm', path: '/products' },
						{ name: product.name, path: productPath(product) },
					]),
				]}
			/>
			<Header />
			<main>
				<Intro className='bg-card'>
					<div
						className={`grid grid-col md:grid-row md:grid-cols-10 w-full max-w-[80rem] h-full gap-12 px-4 items-center`}>
						<div className='md:col-span-4'>
							<Image
								width={0}
								height={0}
								src={product.image}
								alt={`${product.name}`}
								className='object-contain w-full h-[300px] md:h-[320px]'
								sizes='100vw, 100vw'
							/>
						</div>
						<div className='flex flex-col justify-center flex-wrap md:col-span-6'>
							<Link
								className='text-lg md:text-xl text-notation font-semibold mb-3'
								href={`/products#${category.tag}`}>
								{category.name}
							</Link>
							<h1 className='text-2xl md:text-3xl font-semibold mb-4 text-heading'>
								{product.name}
							</h1>
							<div className='flex flex-row gap-2 flex-wrap text-lg lg:text-xl mb-4'>
								{industryRecords.length ? (
									industryRecords.map((industry, index) => {
										return (
											<TagButton
												key={index}
												href={industryPath(industry)}>
												{industry.name}
											</TagButton>
										)
									})
								) : (
									<TagButton href=''>Khác</TagButton>
								)}
							</div>
							{product.features.length > 1 ? (
							<Intro.List className='text-base lg:text-base'>
								{product.features.map((item, index) => (
									<li key={index}>{item}</li>
								))}
							</Intro.List>
							) : (
								<div>{product.features[0]}</div>
							)}
							{product.ctaButton ? (
								<Button
									href={product.ctaButton.href}
									className='w-full text-center'>
									{product.ctaButton.label}
								</Button>
							) : (
								<Button
									href={telHref(settings.hotline)}
									className='w-full text-center'>
									Liên hệ ngay: {settings.hotline}
								</Button>
							)}
						</div>
					</div>
				</Intro>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>Mô tả</Section.Heading>
					<RenderMarkdownBlock className='mb-0' content={product.desc} />
				</Section>
				{specifications.length > 0 && (<Section>
					<Section.Heading>Các thông số</Section.Heading>
					{specifications.map((spec, index) => {
						return (
							<Section.Detail
								key={index}
								title={spec.title}>
								<RenderMarkdownBlock content={spec.desc} />
							</Section.Detail>
						)
					})}
				</Section>)}
				<Section>
					<Section.Heading>Tài liệu</Section.Heading>
					<div className='flex flex-col gap-2'>
						{documents.map((doc, index) => (
							<DocCard
								key={index}
								title={doc.title}
								href={doc.href}
							/>
						))}
					</div>
				</Section>
				{assets.length ? (
					<Section>
						<Section.Heading>Hình ảnh</Section.Heading>
						<div className='flex flex-col gap-2'>
							{assets.map((asset, index) => (
								<div key={index}>
									<Image
										width={0}
										height={0}
										src={asset}
										alt={`Image ${index}`}
										className='object-contain w-full h-auto rounded-md'
										sizes='100vw, 100vw'
									/>
								</div>
							))}
						</div>
					</Section>
				) : null}
				{faqs.length > 0 && (
					<Section>
						<Section.Heading>Câu hỏi thường gặp</Section.Heading>
						<FaqList faqs={faqs} />
					</Section>
				)}
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
