import { adminDb } from '@/lib/admin-db'
import { normPartner, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import PartnersForm from '@/components/admin/PartnersForm'

export default async function New() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm đối tác' />
			<PartnersForm initial={normPartner({ sort_order: await nextSort(c, 'partners') })} />
		</div>
	)
}
