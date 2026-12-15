import { adminDb } from '@/lib/admin-db'
import { normBanner, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import BannerForm from '@/components/admin/BannerForm'

export default async function NewBanner() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm banner' />
			<BannerForm initial={normBanner({ sort_order: await nextSort(c, 'banners') })} />
		</div>
	)
}
