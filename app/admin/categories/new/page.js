import { adminDb } from '@/lib/admin-db'
import { normCategory, nextSort } from '@/lib/admin-forms'
import { PageHeader } from '@/components/admin/ui'
import CategoryForm from '@/components/admin/CategoryForm'

export default async function NewCategory() {
	const c = adminDb()
	return (
		<div>
			<PageHeader title='Thêm danh mục' />
			<CategoryForm initial={normCategory({ sort_order: await nextSort(c, 'categories') })} />
		</div>
	)
}
