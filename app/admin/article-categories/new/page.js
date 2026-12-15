import { adminDb } from '@/lib/admin-db'
import { normArticleCategory, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import ArticleCategoryForm from '@/components/admin/ArticleCategoryForm'

export default async function New() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm danh mục bài viết' />
			<ArticleCategoryForm initial={normArticleCategory({ sort_order: await nextSort(c, 'article_categories') })} />
		</div>
	)
}
