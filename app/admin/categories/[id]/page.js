import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normCategory } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import CategoryForm from '@/components/admin/CategoryForm'

export default async function EditCategory({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const { data, error } = await adminDb().from('categories').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title='Sửa danh mục' desc={data.name} />
			<CategoryForm key={data.updated_at} initial={normCategory(data)} />
		</div>
	)
}
