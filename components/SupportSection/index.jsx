import { SupportCard } from '@/components/Card'
import Section from '@/components/Layout/Section'
import { getSupportItems } from '@/lib/pages'

export default async function SupportSection() {
	const items = await getSupportItems()
	if (!items.length) return null
	return (
		<Section className='bg-white'>
			<div className='grid gap-8 lg:gap-12 grid-cols-1 lg:grid-cols-3 w-full'>
				{items.map((support, index) => (
					<SupportCard
						key={index}
						name={support.name}
						image={support.icon}
						desc={support.desc}
						href='/contact'
					/>
				))}
			</div>
		</Section>
	)
}
