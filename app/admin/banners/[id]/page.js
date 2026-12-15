import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normBanner } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import BannerForm from '@/components/admin/BannerForm'

export default async function EditBanner({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const { data, error } = await adminDb().from('banners').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title='Sửa banner' desc={data.title} />
			<BannerForm key={data.updated_at} initial={normBanner(data)} />
		</div>
	)
}
