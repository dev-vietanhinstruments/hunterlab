import { adminDb } from '@/lib/admin-db'
import { normStandard, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import StandardsForm from '@/components/admin/StandardsForm'

export default async function New() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm tiêu chuẩn' />
			<StandardsForm initial={normStandard({ sort_order: await nextSort(c, 'standards') })} />
		</div>
	)
}
