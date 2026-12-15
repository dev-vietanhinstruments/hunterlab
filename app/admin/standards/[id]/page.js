import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normStandard } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import StandardsForm from '@/components/admin/StandardsForm'

export default async function Edit({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const { data, error } = await adminDb().from('standards').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title='Sửa tiêu chuẩn' desc={data.name} />
			<StandardsForm key={data.updated_at} initial={normStandard(data)} />
		</div>
	)
}
