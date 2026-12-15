import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import ProductCard from '@/components/Card'
import { getProducts, getIndustries, getIndustry } from '@/lib/data'
import { productPath, industryPath } from '@/lib/paths'
import { notFound } from 'next/navigation'
import Section from '@/components/Layout/Section'
import Intro from '@/components/Layout/Intro'
import SupportSection from '@/components/SupportSection'
import JsonLd from '@/components/JsonLd'
import { abs, redirectIfStale, breadcrumbLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'

export const revalidate = 3600


export async function generateMetadata({ params }) {
	const id = params.slug.split('-i.')[1]

	const industry = await getIndustry(id)
	if (!industry) return {}

	return {
	  title: industry.seoTitle || industry.name,
	  ...(industry.seoDescription ? { description: industry.seoDescription } : {}),
	  alternates: { canonical: `${SITE_URL}${industryPath(industry)}` },
	  openGraph: {
	    title: industry.seoTitle || industry.name,
	    url: `${SITE_URL}${industryPath(industry)}`,
	    ...(industry.cover ? { images: [abs(industry.cover)] } : {}),
	  },
	}
}

export async function generateStaticParams() {
	const industries = await getIndustries()
	return industries.map((industry) => ({
		slug: industryPath(industry).replace('/industries/', ''),
	}))
}

export default async function Page({ params }) {
	const id = params.slug.split('-i.')[1]

	const industry = await getIndustry(id)
	if (!industry) notFound()
	redirectIfStale(`/industries/${params.slug}`, industryPath(industry))
	const PRODUCTS = await getProducts()
	const products = industry.products
	const application = industry.application

	return (
		<div className='flex flex-col relative'>
			<JsonLd
				data={breadcrumbLd([
					{ name: 'Trang chủ', path: '/' },
					{ name: 'Lĩnh vực', path: '/industries' },
					{ name: industry.name, path: industryPath(industry) },
				])}
			/>
			<Header />
			<main>
				<Intro
					className='h-[300px] md:h-[320px] px-4 justify-end'
					style={{ backgroundImage: `url(${industry.cover})` }}>
					<div className='w-full max-w-[80rem] px-4'>
						<h1 className='text-3xl sm:text-4xl lg:text-5xl text-white mb-8'>
							Giải pháp đo màu cho ngành{' '}
							<span className='font-bold text-white'>
								{industry.name}
							</span>
						</h1>
					</div>
				</Intro>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>Ứng dụng</Section.Heading>
					<Section.Subtext>{application.desc}</Section.Subtext>
					<Section.List>
						{application.items.map((item, index) => (
							<li key={index}>{item}</li>
						))}
					</Section.List>
				</Section>
				<Section>
					<Section.Heading>
						Một số công cụ và giải pháp đo màu
					</Section.Heading>
					<div className='grid grid-flow-row grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
						{products.map((product) => {
							const matchedProduct = PRODUCTS.find(
								(prod) => prod.id === product
							)
							if (!matchedProduct) return null
							return (
								<ProductCard
									key={matchedProduct.id}
									name={matchedProduct.name}
									image={matchedProduct.image}
									href={productPath(matchedProduct)}
								/>
							)
						})}
					</div>
				</Section>
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
