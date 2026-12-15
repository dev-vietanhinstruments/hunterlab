import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normPartner } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import PartnersForm from '@/components/admin/PartnersForm'

export default async function Edit({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const { data, error } = await adminDb().from('partners').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title='Sửa đối tác' desc={data.name} />
			<PartnersForm key={data.updated_at} initial={normPartner(data)} />
		</div>
	)
}
