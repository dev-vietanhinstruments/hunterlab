import RenderMarkdownBlock from '@/components/RenderBlock'
import JsonLd from '@/components/JsonLd'
import { plain } from '@/lib/seo'
import { marked } from 'marked'

// Danh sách câu hỏi hiển thị trên trang + dữ liệu FAQPage cho Google/AI.
export default function FaqList({ faqs }) {
	if (!faqs.length) return null
	const ld = {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map((f) => ({
			'@type': 'Question',
			name: f.question,
			acceptedAnswer: { '@type': 'Answer', text: plain(marked(f.answer || '', { breaks: true }), 1000) },
		})),
	}
	return (
		<>
			<JsonLd data={ld} />
			<div className='flex flex-col gap-3 max-w-4xl'>
				{faqs.map((f) => (
					<details key={f.id} className='rounded-md border border-slate-200 bg-white p-4'>
						<summary className='cursor-pointer font-semibold text-heading'>{f.question}</summary>
						<RenderMarkdownBlock content={f.answer} className='mt-3 text-base' />
					</details>
				))}
			</div>
		</>
	)
}
