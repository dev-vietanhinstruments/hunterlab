import { adminDb } from '@/lib/admin-db'
import { normProduct, nextSort } from '@/lib/admin-forms'
import { PageHeader, Notice } from '@/components/admin/ui'
import ProductForm from '@/components/admin/ProductForm'

export default async function NewProduct({ searchParams }) {
	const c = adminDb()
	const [k, i, sort] = await Promise.all([
		c.from('categories').select('id,name').order('sort_order'),
		c.from('industries').select('id,name').order('sort_order'),
		nextSort(c, 'products'),
	])
	if (k.error || i.error) return <Notice type='error'>{(k.error || i.error).message}</Notice>
	const initial = normProduct({ sort_order: sort, category_id: Number(searchParams?.category) || '' })
	return (
		<div>
			<PageHeader title='Thêm sản phẩm' />
			<ProductForm initial={initial} categories={k.data} industries={i.data} />
		</div>
	)
}
