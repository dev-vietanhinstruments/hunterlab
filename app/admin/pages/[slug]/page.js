import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { PageHeader, Notice } from '@/components/admin/ui'
import PageForm from '@/components/admin/PageForm'

export default async function EditPage({ params }) {
	const { data, error } = await adminDb().from('pages').select('*').eq('slug', params.slug).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title={`Sửa: ${data.title}`} />
			<PageForm key={data.updated_at} initial={{
				slug: data.slug,
				title: data.title || '',
				content: data.content || '',
				items: data.extra?.items || [],
				published: data.published,
				seo_title: data.seo_title || '',
				seo_description: data.seo_description || '',
			}} />
		</div>
	)
}
