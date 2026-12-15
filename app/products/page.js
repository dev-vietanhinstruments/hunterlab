import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import { getBanners } from '@/lib/banners'
import ProductCard, { DocCard } from '@/components/Card'
import BannerSlider from '@/components/Carousel/BannerSlider'
import { getProducts, getCategories } from '@/lib/data'
import { productPath } from '@/lib/paths'
import Intro from '@/components/Layout/Intro'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'


export const metadata = {
	title: "Sản phẩm",
	alternates: { canonical: "/products" },
};

export const revalidate = 3600

export default async function Products() {
	const banners = await getBanners('inner')
	const [PRODUCTS, CATEGORIES] = await Promise.all([getProducts(), getCategories()])

	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<Intro className='block p-0 sm:p-0 lg:p-0 overflow-hidden'>
					<BannerSlider banners={banners} />
				</Intro>
				{CATEGORIES.map((category, index) => {
					const items = PRODUCTS.filter((product) => product.category === category.id)
					return (
						<Section
							key={category.id}
							id={category.tag}
							className={index === 0 ? 'pt-16 sm:pt-20 lg:pt-24' : undefined}>
							<Section.Heading>{category.name}</Section.Heading>
							{category.description ? (
								<Section.Subtext>{category.description}</Section.Subtext>
							) : null}
							<div className='grid grid-flow-row grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
								{items.map((product) => (
									<div key={product.id}>
										<ProductCard
											name={product.name}
											image={product.image}
											href={productPath(product)}
										/>
									</div>
								))}
							</div>
						</Section>
					)
				})}
				<Section>
					<Section.Heading>Tài Liệu</Section.Heading>
					<div className='flex flex-col gap-2'>
						<DocCard
							title='Màu sắc và hình thức'
							href='https://www.hunterlab.com/media/documents/an-1033-00-color-versus-appearance.pdf'
						/>
						<DocCard
							title='Nhận thức và ý nghĩa màu sắc'
							href='https://www.hunterlab.com/blog/spectrophotometers-facilitate-color-communication-across-languages-and-cultures/'
						/>
						<DocCard
							title='Đo lường các thuộc tính hình học của sản phẩm'
							href='https://support.hunterlab.com/hc/en-us/articles/203420399-Measuring-the-Geometric-Attributes-of-Your-Products-AN-1007b'
						/>
						<DocCard
							title='Các tài liệu ứng dụng'
							href='https://www.hunterlab.com/en/learn/application-notes/'
						/>
						<DocCard
							title='Các phương pháp đo lường'
							href='https://www.hunterlab.com/en/learn/measurement-methods/'
						/>
					</div>
				</Section>
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
