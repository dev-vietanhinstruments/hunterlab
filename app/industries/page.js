import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import { PRODUCTS } from '@/consts/homepage'
import { getBanners } from '@/lib/banners'
import { getIndustries } from '@/lib/data'
import { industryPath } from '@/lib/paths'
import ProductCard, { IndustryCard } from '@/components/Card'
import BannerSlider from '@/components/Carousel/BannerSlider'
import Intro from '@/components/Layout/Intro'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'

export const metadata = {
	title: "Lĩnh vực",
	alternates: { canonical: "/industries" },
};

export const revalidate = 3600

export default async function Page() {
	const banners = await getBanners('inner')
	const INDUSTRIES = await getIndustries()
	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<Intro className='block p-0 sm:p-0 lg:p-0 overflow-hidden'>
					<BannerSlider banners={banners} />
				</Intro>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>Lĩnh vực</Section.Heading>
					<Section.Subtext>
						Cung cấp giải pháp đo màu cho nhiều lĩnh vực
					</Section.Subtext>
					<div className='grid grid-flow-row grid-cols-2 md:grid-cols-3 gap-6 w-full'>
						{INDUSTRIES.map((industry, index) => {
							const href = industryPath(industry);
							return (
								<IndustryCard
									key={index}
									name={industry.name}
									image={industry.icon}
									href={href}
								/>
							)
						})}
					</div>
				</Section>
                <Section>
					<Section.Heading>Thiết bị và giải pháp</Section.Heading>
					<Section.Subtext>
						Hiệu quả, tinh gọn và chính xác
					</Section.Subtext>
					<div className='grid grid-flow-row grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6'>
						{PRODUCTS.map((product, index) => (
							<ProductCard
								key={index}
								name={product.name}
								image={product.image}
								href={product.href}
							/>
						))}
					</div>
				</Section>
				<SupportSection	/>
			</main>
			<Footer />
		</div>
	)
}
