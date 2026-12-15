import { notFound } from 'next/navigation'
import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'
import RenderMarkdownBlock from '@/components/RenderBlock'
import { getPage } from '@/lib/pages'

export async function staticMetadata(slug) {
	const page = await getPage(slug)
	if (!page || !page.published) return {}
	return {
		title: page.seo_title || page.title,
		...(page.seo_description ? { description: page.seo_description } : {}),
	}
}

export default async function StaticPage({ slug }) {
	const page = await getPage(slug)
	if (!page || !page.published) notFound()
	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>{page.title}</Section.Heading>
					<RenderMarkdownBlock content={page.content} className='text-base lg:text-lg max-w-4xl' />
				</Section>
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
