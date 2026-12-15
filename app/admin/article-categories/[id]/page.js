import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normArticleCategory } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import ArticleCategoryForm from '@/components/admin/ArticleCategoryForm'

export default async function Edit({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const { data, error } = await adminDb().from('article_categories').select('*').eq('id', id).maybeSingle()
	if (error) return <Notice type='error'>{error.message}</Notice>
	if (!data) notFound()
	return (
		<div>
			<PageHeader title='Sửa danh mục bài viết' desc={data.name} />
			<ArticleCategoryForm key={data.updated_at} initial={normArticleCategory(data)} />
		</div>
	)
}
