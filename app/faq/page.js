import { notFound } from 'next/navigation'
import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'
import FaqList from '@/components/FaqList'
import { getFaqs } from '@/lib/faqs'

export const revalidate = 3600
export const metadata = {
	title: 'Câu hỏi thường gặp',
	alternates: { canonical: '/faq' },
}

export default async function Page() {
	const faqs = await getFaqs()
	if (!faqs.length) notFound()
	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>Câu hỏi thường gặp</Section.Heading>
					<FaqList faqs={faqs} />
				</Section>
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
