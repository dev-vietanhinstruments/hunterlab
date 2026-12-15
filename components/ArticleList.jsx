import Link from 'next/link'
import Header from '@/components/Header/index'
import Footer from '@/components/Footer/index'
import Section from '@/components/Layout/Section'
import SupportSection from '@/components/SupportSection'
import { articlePath } from '@/lib/paths'

const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('vi-VN') : '')

export default function ArticleList({ title, intro, articles, categories, activeTag }) {
	const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]))
	const chip = (on) =>
		`rounded-full border px-4 py-1.5 text-sm ${on ? 'bg-primary text-white border-primary' : 'border-slate-300 text-slate-700 hover:border-primary hover:text-primary'}`
	return (
		<div className='flex flex-col relative'>
			<Header />
			<main>
				<Section className='mt-8 sm:mt-12'>
					<Section.Heading>{title}</Section.Heading>
					{intro && <p className='text-lg text-heading mb-6'>{intro}</p>}
					{categories.length > 0 && (
						<div className='flex flex-wrap gap-2 mb-8'>
							<Link href='/blog' className={chip(!activeTag)}>Tất cả</Link>
							{categories.map((c) => (
								<Link key={c.id} href={`/blog/category/${c.tag}`} className={chip(activeTag === c.tag)}>{c.name}</Link>
							))}
						</div>
					)}
					{articles.length === 0 ? (
						<p className='text-base text-slate-600'>Chưa có bài viết nào.</p>
					) : (
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
							{articles.map((a) => (
								<Link key={a.id} href={articlePath(a)} className='group flex flex-col rounded-md border border-slate-200 overflow-hidden bg-white hover:shadow-md transition-shadow'>
									{a.cover ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img src={a.cover} alt={a.title} className='w-full h-48 object-cover' loading='lazy' />
									) : (
										<div className='w-full h-48 bg-card' />
									)}
									<div className='flex flex-col gap-2 p-4'>
										<div className='text-sm text-slate-500'>
											{fmt(a.date)}
											{catName[a.categoryId] ? ` · ${catName[a.categoryId]}` : ''}
										</div>
										<h3 className='text-lg font-semibold text-primary group-hover:underline'>{a.title}</h3>
										{a.excerpt && <p className='text-base text-slate-700 line-clamp-3'>{a.excerpt}</p>}
									</div>
								</Link>
							))}
						</div>
					)}
				</Section>
				<SupportSection />
			</main>
			<Footer />
		</div>
	)
}
