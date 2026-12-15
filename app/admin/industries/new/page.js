import { adminDb } from '@/lib/admin-db'
import { normIndustry, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import IndustryForm from '@/components/admin/IndustryForm'

export default async function NewIndustry() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm lĩnh vực' />
			<IndustryForm initial={normIndustry({ sort_order: await nextSort(c, 'industries') })} />
		</div>
	)
}
