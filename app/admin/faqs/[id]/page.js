import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normFaq } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import FaqForm from '@/components/admin/FaqForm'

export default async function Edit({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const c = adminDb()
	const { data, error } = await c.from('faqs').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	const { data: prods } = await c.from('products').select('id,name').order('name')
	return (
		<div>
			<PageHeader title='Sửa câu hỏi' desc={data.question} />
			<FaqForm key={data.updated_at} products={prods || []} initial={normFaq(data)} />
		</div>
	)
}
