import { adminDb } from '@/lib/admin-db'
import { normFaq, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import FaqForm from '@/components/admin/FaqForm'

export default async function New() {
	const c = adminDb()
	const { data: prods } = await c.from('products').select('id,name').order('name')
	return (
		<div>
			<PageHeader title='Thêm câu hỏi' />
			<FaqForm products={prods || []} initial={normFaq({ sort_order: await nextSort(c, 'faqs') })} />
		</div>
	)
}
