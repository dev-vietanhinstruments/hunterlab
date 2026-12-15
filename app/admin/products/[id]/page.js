import { notFound } from 'next/navigation'
import { adminDb } from '@/lib/admin-db'
import { normProduct } from '@/lib/admin-forms'
import { productPath } from '@/lib/paths'
import { PageHeader, Notice } from '@/components/admin/ui'
import ProductForm from '@/components/admin/ProductForm'

export default async function EditProduct({ params }) {
	const id = Number(params.id)
	if (!Number.isInteger(id)) notFound()
	const c = adminDb()
	const [p, k, i] = await Promise.all([
		c.from('products').select('*').eq('id', id).maybeSingle(),
		c.from('categories').select('id,name').order('sort_order'),
		c.from('industries').select('id,name').order('sort_order'),
	])
	const err = p.error || k.error || i.error
	if (err) return <Notice type='error'>{err.message}</Notice>
	if (!p.data) notFound()
	return (
		<div>
			<PageHeader title='Sửa sản phẩm' desc={p.data.name} />
			<ProductForm
				key={p.data.updated_at}
				initial={normProduct(p.data)}
				categories={k.data}
				industries={i.data}
				publicUrl={productPath(p.data)}
			/>
		</div>
	)
}
